#!/usr/bin/env python3
"""Hermetic tests for the real MCP proxy token seam."""
import contextlib
import importlib.util
import io
import pathlib
import subprocess
import tempfile
import unittest
from unittest import mock

SPEC = importlib.util.spec_from_file_location(
    "rtp_mcp_proxy", pathlib.Path(__file__).with_name("proxy.py"))
proxy = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(proxy)


class TokenTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.helper = pathlib.Path(self.temp.name) / "gh-app-api"
        self.helper.write_bytes(b"canonical helper bytes\n")
        proxy._token = {"value": None, "minted": 0.0}

    def tearDown(self):
        self.temp.cleanup()

    def completed(self, output):
        return subprocess.CompletedProcess(args=["ssh"], returncode=0,
                                           stdout=output, stderr=b"")

    def test_canonical_bytes_exact_argv_and_cache(self):
        run = mock.Mock(return_value=self.completed(b"synthetic-mint-output\n"))
        with mock.patch.object(proxy, "MINT", self.helper), \
                mock.patch.object(proxy.subprocess, "run", run), \
                mock.patch.object(proxy.time, "time", side_effect=[1000, 1001]):
            output = io.StringIO()
            with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
                first = proxy.token()
                second = proxy.token()
        self.assertEqual(first, "synthetic-mint-output")
        self.assertEqual(second, first)
        run.assert_called_once_with(
            ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10",
             "user001@lab-host-2", "sudo -n python3 - --mint-only --quiet"],
            input=b"canonical helper bytes\n", capture_output=True,
            check=True, timeout=60)
        self.assertNotIn("synthetic-mint-output", output.getvalue())

    def test_cache_refreshes_after_fifty_minutes(self):
        run = mock.Mock(side_effect=[self.completed(b"synthetic-A"),
                                     self.completed(b"synthetic-B")])
        with mock.patch.object(proxy, "MINT", self.helper), \
                mock.patch.object(proxy.subprocess, "run", run), \
                mock.patch.object(proxy.time, "time",
                                  side_effect=[1000, 1000 + proxy.REFRESH_AFTER, 4001]):
            self.assertEqual(proxy.token(), "synthetic-A")
            self.assertEqual(proxy.token(), "synthetic-B")
        self.assertEqual(run.call_count, 2)

    def test_empty_output_fails_closed_without_caching(self):
        with mock.patch.object(proxy, "MINT", self.helper), \
                mock.patch.object(proxy.subprocess, "run",
                                  return_value=self.completed(b" \n")):
            with self.assertRaisesRegex(RuntimeError, "returned nothing"):
                proxy.token()
        self.assertIsNone(proxy._token["value"])

    def test_ssh_failure_has_no_output_or_cached_value(self):
        failure = subprocess.CalledProcessError(
            255, "ssh", stderr=b"synthetic-mint-output")
        output = io.StringIO()
        with mock.patch.object(proxy, "MINT", self.helper), \
                mock.patch.object(proxy.subprocess, "run", side_effect=failure), \
                contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            with self.assertRaises(subprocess.CalledProcessError):
                proxy.token()
        self.assertIsNone(proxy._token["value"])
        self.assertNotIn("synthetic-mint-output", output.getvalue())


if __name__ == "__main__":
    unittest.main()
