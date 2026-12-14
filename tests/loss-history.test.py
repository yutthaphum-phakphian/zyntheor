import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from qplus_native.trainer import NativeTrainer


class FakeTokenizer:
    def encode(self, _text):
        return [1, 2, 3]


class FakeOptimizer:
    def __init__(self):
        self.step_count = 0

    def zero_grad(self):
        pass

    def clip_grad_norm(self, _max_norm):
        pass

    def step(self):
        self.step_count += 1


class PassThroughLayer:
    def backward(self, gradients):
        return gradients


def create_fake_trainer():
    trainer = object.__new__(NativeTrainer)
    trainer.d_model = 1
    trainer.tokenizer = FakeTokenizer()
    trainer.optimizer = FakeOptimizer()
    trainer.lm_head = PassThroughLayer()
    trainer.norm2 = PassThroughLayer()
    trainer.ffn = PassThroughLayer()
    trainer.norm1 = PassThroughLayer()
    trainer.attn = PassThroughLayer()
    trainer.training_history = []
    trainer.forward_token = lambda _token_id: ([0.0], {})
    return trainer


class LossHistoryTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.data_dir_patch = mock.patch.dict(os.environ, {"ZYNTHEOR_DATA_DIR": self.temp_dir.name})
        self.data_dir_patch.start()

    def tearDown(self):
        self.data_dir_patch.stop()
        self.temp_dir.cleanup()

    def test_native_training_persists_each_epoch_and_appends_across_runs(self):
        trainer = create_fake_trainer()
        self.assertEqual(NativeTrainer.get_loss_history(trainer), [])
        loss_values = [2.0, 1.0, 0.8, 0.5]

        with mock.patch("qplus_native.trainer.cross_entropy_loss_and_grad") as loss_fn:
            loss_fn.side_effect = [(loss, [0.1]) for loss in loss_values]
            first_run = NativeTrainer.train_on_text(trainer, "test corpus", epochs=2)

        first_history = NativeTrainer.get_loss_history(trainer)
        self.assertEqual(len(first_history), 2)
        self.assertEqual([entry["step"] for entry in first_history], [1, 2])
        self.assertEqual([entry["epoch"] for entry in first_history], [1, 2])
        self.assertEqual([entry["loss"] for entry in first_history], [1.5, 0.65])
        self.assertEqual({entry["run_id"] for entry in first_history}, {first_run["run_id"]})
        self.assertEqual(first_run["loss_history"], first_history)

        with mock.patch("qplus_native.trainer.cross_entropy_loss_and_grad") as loss_fn:
            loss_fn.side_effect = [(loss, [0.1]) for loss in [1.4, 1.2]]
            second_run = NativeTrainer.train_on_text(trainer, "another corpus", epochs=1)

        persisted_history = NativeTrainer.get_loss_history(create_fake_trainer())
        self.assertEqual([entry["step"] for entry in persisted_history], [1, 2, 3])
        self.assertEqual(persisted_history[-1]["run_id"], second_run["run_id"])
        self.assertNotEqual(persisted_history[0]["run_id"], persisted_history[-1]["run_id"])

    def test_corrupt_history_fails_closed_instead_of_returning_demo_values(self):
        history_path = os.path.join(self.temp_dir.name, "training_loss_history.json")
        with open(history_path, "w", encoding="utf-8") as history_file:
            history_file.write("{invalid json")

        with self.assertRaisesRegex(RuntimeError, "FAIL_CLOSED"):
            NativeTrainer.get_loss_history(create_fake_trainer())

    def test_history_rejects_non_finite_loss(self):
        history_path = os.path.join(self.temp_dir.name, "training_loss_history.json")
        with open(history_path, "w", encoding="utf-8") as history_file:
            json.dump([{"step": 1, "loss": float("nan")}], history_file)

        with self.assertRaisesRegex(RuntimeError, "FAIL_CLOSED"):
            NativeTrainer.get_loss_history(create_fake_trainer())


if __name__ == "__main__":
    unittest.main()
