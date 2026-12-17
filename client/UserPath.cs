using System;
using System.IO;
using System.Collections.Generic;
using Microsoft.Win32;

internal static class UserPath
{
    static int Main(string[] args)
    {
        if (args.Length != 1 || (args[0] != "--install-path" && args[0] != "--remove-path")) return 2;
        Update(args[0] == "--install-path");
        return 0;
    }

    internal static string Edit(string value, string bin, bool install)
    {
        var parts = new List<string>();
        if (!String.IsNullOrEmpty(value))
            foreach (string item in value.Split(';'))
                if (!String.Equals(item.Trim().Trim('"').TrimEnd('\\'), bin, StringComparison.OrdinalIgnoreCase))
                    parts.Add(item);
        if (install) parts.Insert(0, bin);
        return String.Join(";", parts);
    }

    internal static void Update(bool install)
    {
        string bin = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "bin");
        using (var key = Registry.CurrentUser.CreateSubKey("Environment"))
        {
            var raw = key.GetValue("Path", null, RegistryValueOptions.DoNotExpandEnvironmentNames);
            var kind = raw == null ? RegistryValueKind.ExpandString : key.GetValueKind("Path");
            string value = Edit((string)raw, bin, install);
            if (value == (string)raw) return;
            if (value.Length == 0) key.DeleteValue("Path", false);
            else key.SetValue("Path", value, kind);
        }
    }
}
