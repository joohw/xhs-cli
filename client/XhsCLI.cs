using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

internal static class XhsCLI
{
    static int Main()
    {
        try
        {
            string root = AppDomain.CurrentDomain.BaseDirectory;
            var start = new ProcessStartInfo(Path.Combine(root, "cli", "node.exe"), "dist/cli/desktop.js");
            start.WorkingDirectory = Path.Combine(root, "cli");
            start.UseShellExecute = false;
            start.CreateNoWindow = true;
            start.RedirectStandardError = true;
            start.StandardErrorEncoding = System.Text.Encoding.UTF8;
            start.EnvironmentVariables["CHROME_PATH"] = Path.Combine(root, "chrome-win64", "chrome.exe");
            using (var child = Process.Start(start))
            {
                string message = child.StandardError.ReadToEnd();
                child.WaitForExit();
                if (child.ExitCode != 0) throw new Exception(message.Trim());
            }
            return 0;
        }
        catch (Exception error)
        {
            MessageBox.Show(error.Message, "XHS CLI", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
