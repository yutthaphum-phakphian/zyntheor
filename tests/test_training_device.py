import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from qplus_native.dataset import SovereignSampleDataset
from qplus_native.trainer import _resolve_device, _restore_training_checkpoint


class FakeDevice:
    def __init__(self, value):
        self.type, _, index = value.partition(":")
        self.index = int(index) if index else None

    def __str__(self):
        return f"{self.type}:{self.index}" if self.index is not None else self.type


class TrainingDeviceTests(unittest.TestCase):
    def setUp(self):
        self.cuda = SimpleNamespace(
            is_available=mock.Mock(return_value=True),
            current_device=mock.Mock(return_value=0),
            device_count=mock.Mock(return_value=2),
        )
        self.torch = SimpleNamespace(cuda=self.cuda, device=FakeDevice)

    def test_auto_uses_cuda_when_available_and_cpu_otherwise(self):
        self.assertEqual(str(_resolve_device("auto", self.torch)), "cuda")
        self.cuda.is_available.return_value = False
        self.assertEqual(str(_resolve_device("auto", self.torch)), "cpu")

    def test_explicit_cuda_does_not_silently_fall_back(self):
        self.cuda.is_available.return_value = False
        with self.assertRaisesRegex(RuntimeError, "CUDA was requested"):
            _resolve_device("cuda", self.torch)

    def test_cuda_index_is_validated(self):
        self.assertEqual(str(_resolve_device("cuda:1", self.torch)), "cuda:1")
        with self.assertRaisesRegex(ValueError, "index 2 is unavailable"):
            _resolve_device("cuda:2", self.torch)

    def test_invalid_device_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "device must be"):
            _resolve_device("gpu", self.torch)

    def test_sample_dataset_is_repeatable(self):
        first = SovereignSampleDataset(seq_len=16, num_samples=5)
        second = SovereignSampleDataset(seq_len=16, num_samples=5)
        self.assertEqual(first.samples, second.samples)

    def test_restore_checkpoint_rejects_missing_file(self):
        with self.assertRaisesRegex(FileNotFoundError, "Checkpoint not found"):
            _restore_training_checkpoint(
                "/missing/checkpoint.pt",
                None,
                None,
                "cpu",
                SimpleNamespace(load=mock.Mock())
            )


if __name__ == "__main__":
    unittest.main()
