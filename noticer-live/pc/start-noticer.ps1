# Starts the noticer.io app on this PC on port 3000. Run with -Setup once to install packages, build and add the sign in task.
param([switch]$Setup)
$ErrorActionPreference = 'Stop'
$app = Split-Path -Parent $PSScriptRoot
Set-Location $app
if (-not (Test-Path (Join-Path $app '.env.local'))) { Write-Output 'Missing .env.local (the keys). Nothing started.'; exit 2 }
if ($Setup) {
    npm ci --no-audit --no-fund
    $env:NEXT_TELEMETRY_DISABLED = '1'
    npx next build
    $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $PSCommandPath + '"')
    $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
    $settings = New-ScheduledTaskSettingsSet -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
    Register-ScheduledTask -TaskName 'Noticer Site' -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
    Write-Output 'Built and added the task "Noticer Site". It starts at sign in.'
    exit 0
}
$env:NEXT_TELEMETRY_DISABLED = '1'
$log = Join-Path $env:USERPROFILE 'Noticer\site.log'
npx next start -p 3000 *>> $log
exit $LASTEXITCODE
