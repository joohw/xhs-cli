using System;
using System.Diagnostics;
using System.IO;

internal static class Command
{
    static int Main()
    {
        try
        {
            string root = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, ".."));
            // Forward the original argument tail, preserving quotes and empty values.
            string line = Environment.CommandLine;
            int end = line[0] == '"' ? line.IndexOf('"', 1) + 1 : line.IndexOfAny(new[] { ' ', '\t' });
            string args = end < 0 ? "" : line.Substring(end);
            var start = new ProcessStartInfo(Path.Combine(root, "cli", "node.exe"),
                "\"" + Path.Combine(root, "cli", "dist", "cli", "index.js") + "\"" + args);
            start.UseShellExecute = false;
            start.EnvironmentVariables["CHROME_PATH"] = Path.Combine(root, "chrome-win64", "chrome.exe");
            using (var child = Process.Start(start))
            {
                child.WaitForExit();
                return child.ExitCode;
            }
        }
        catch (Exception error)
        {
            Console.Error.WriteLine("[xhs] " + error.Message);
            return 1;
        }
    }
}
