$ErrorActionPreference='Stop'
$action=New-ScheduledTaskAction -Execute (Get-Command node.exe).Source -WorkingDirectory $PSScriptRoot -Argument 'buscar.mjs'
$trigger=New-ScheduledTaskTrigger -Daily -At '08:00'
$options=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 20)
Register-ScheduledTask -TaskName 'Martina-Busca-Gupy' -Action $action -Trigger $trigger -Settings $options | Select-Object TaskName,State
Get-ScheduledTaskInfo -TaskName 'Martina-Busca-Gupy' | Select-Object NextRunTime | Format-List
