param(
  [string]$Action,
  [string]$WindowTitle = "VisualBoyAdvance",
  [int]$BaseAddr = 0x005A8F50,
  [int]$Offset = 0x244EC,
  [int]$NatureIndex = 0,
  [int]$RandomSeed = 0
)

Add-Type @"
using System;
using System.Runtime.InteropServices;

public class WinAPI {
    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, uint dwProcessId);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool ReadProcessMemory(IntPtr hProcess, IntPtr lpBaseAddress, byte[] lpBuffer, int dwSize, out int lpNumberOfBytesRead);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool WriteProcessMemory(IntPtr hProcess, IntPtr lpBaseAddress, byte[] lpBuffer, int dwSize, out int lpNumberOfBytesWritten);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool CloseHandle(IntPtr hObject);

    public const uint PROCESS_ALL_ACCESS = 0x1F0FFF;
}
"@

function Get-JsonOutput($obj) {
  $obj | ConvertTo-Json -Compress
}

try {
  switch ($Action) {
    "attach" {
      $hWnd = [WinAPI]::FindWindow([NullString]::Value, $WindowTitle)
      if ($hWnd -eq [IntPtr]::Zero) {
        Get-JsonOutput @{ success = $false; error = "Window not found: $WindowTitle" }
        exit 1
      }
      $pid = [uint32]0
      [WinAPI]::GetWindowThreadProcessId($hWnd, [ref]$pid) | Out-Null
      Get-JsonOutput @{ success = $true; pid = $pid; hWnd = $hWnd.ToInt64() }
    }

    "read" {
      $hWnd = [IntPtr]::new((Read-Host) | Out-Null)
      # Read base pointer, then add offset to get nature address
      $hWnd = [WinAPI]::FindWindow([NullString]::Value, $WindowTitle)
      if ($hWnd -eq [IntPtr]::Zero) {
        Get-JsonOutput @{ success = $false; error = "Window not found" }
        exit 1
      }
      $pid = [uint32]0
      [WinAPI]::GetWindowThreadProcessId($hWnd, [ref]$pid) | Out-Null
      $hProc = [WinAPI]::OpenProcess([WinAPI]::PROCESS_ALL_ACCESS, $false, $pid)
      if ($hProc -eq [IntPtr]::Zero) {
        Get-JsonOutput @{ success = $false; error = "Cannot open process. Try running as administrator." }
        exit 1
      }

      # Read pointer at base address
      $buf = New-Object byte[] 4
      $read = 0
      $basePtr = [IntPtr]::new($BaseAddr)
      [WinAPI]::ReadProcessMemory($hProc, $basePtr, $buf, 4, [ref]$read) | Out-Null
      $ptrValue = [BitConverter]::ToUInt32($buf, 0)

      # Add offset to get nature address
      $natureAddr = [IntPtr]::new([long]$ptrValue + $Offset)
      [WinAPI]::ReadProcessMemory($hProc, $natureAddr, $buf, 4, [ref]$read) | Out-Null
      $natureVal = [BitConverter]::ToInt32($buf, 0)
      $natureIdx = $natureVal % 25

      [WinAPI]::CloseHandle($hProc) | Out-Null
      Get-JsonOutput @{ success = $true; natureValue = $natureVal; natureIndex = $natureIdx }
    }

    "write" {
      $hWnd = [WinAPI]::FindWindow([NullString]::Value, $WindowTitle)
      if ($hWnd -eq [IntPtr]::Zero) {
        Get-JsonOutput @{ success = $false; error = "Window not found" }
        exit 1
      }
      $pid = [uint32]0
      [WinAPI]::GetWindowThreadProcessId($hWnd, [ref]$pid) | Out-Null
      $hProc = [WinAPI]::OpenProcess([WinAPI]::PROCESS_ALL_ACCESS, $false, $pid)
      if ($hProc -eq [IntPtr]::Zero) {
        Get-JsonOutput @{ success = $false; error = "Cannot open process. Try running as administrator." }
        exit 1
      }

      # Read pointer at base address
      $buf = New-Object byte[] 4
      $read = 0
      $basePtr = [IntPtr]::new($BaseAddr)
      [WinAPI]::ReadProcessMemory($hProc, $basePtr, $buf, 4, [ref]$read) | Out-Null
      $ptrValue = [BitConverter]::ToUInt32($buf, 0)

      # Calculate nature address
      $natureAddr = [IntPtr]::new([long]$ptrValue + $Offset)

      # Write new nature value: NatureIndex + 25 * RandomSeed
      $newValue = $NatureIndex + 25 * $RandomSeed
      $writeBuf = [BitConverter]::GetBytes([int]$newValue)
      $written = 0
      [WinAPI]::WriteProcessMemory($hProc, $natureAddr, $writeBuf, 4, [ref]$written) | Out-Null

      [WinAPI]::CloseHandle($hProc) | Out-Null
      Get-JsonOutput @{ success = $true; writtenValue = $newValue; bytesWritten = $written }
    }

    default {
      Get-JsonOutput @{ success = $false; error = "Unknown action: $Action" }
      exit 1
    }
  }
} catch {
  Get-JsonOutput @{ success = $false; error = $_.Exception.Message }
  exit 1
}
