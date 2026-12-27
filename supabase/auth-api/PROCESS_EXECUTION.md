# Process-only Windows PowerShell method - PREPARED, NOT RUN

Purpose: use the reviewed local harness without changing CurrentUser, LocalMachine or Group Policy. **Do not execute a hosted stage through this document.** All signup/cleanup/mutation approvals remain separate. No machine/user/process execution policy was changed during this preparation.

Read-only local inspection in the current tooling session found all five scopes Undefined, which resolves to Windows' Restricted default. Repeat these checks in the Acer owner session; sandbox HKCU findings are not proof of that user's policy. Microsoft documents that `powershell.exe -ExecutionPolicy` applies to its new process, not the persistent registry scopes; Group Policy still takes precedence. RemoteSigned permits locally authored unsigned scripts and retains signature checks for Internet-marked scripts. [Microsoft: execution policies](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-5.1).

## Future operator procedure

Use a normal private native terminal as the existing Windows owner, with no transcript/terminal recording or administrator elevation. First record policies in the parent shell:

```powershell
$policyScopes=@('MachinePolicy','UserPolicy','Process','CurrentUser','LocalMachine')
$policiesBefore=@{}
foreach($scope in $policyScopes){$policiesBefore[$scope]=[string](Get-ExecutionPolicy -Scope $scope)}
Get-ExecutionPolicy -List
if($policiesBefore.MachinePolicy -ne 'Undefined' -or $policiesBefore.UserPolicy -ne 'Undefined'){throw 'STOP: managed policy needs review; do not override'}
if($policiesBefore.CurrentUser -eq 'AllSigned' -or $policiesBefore.LocalMachine -eq 'AllSigned'){throw 'STOP: review signing requirement instead of weakening it'}
```

Compare the actual launcher/source hashes with PREPARED_BUNDLE.json before private credentials are entered. Inspect the local script's origin/signature; if Internet Zone.Identifier marking blocks it under RemoteSigned, **STOP** for provenance/signing review. Do not call Unblock-File, remove alternate streams or use Bypass/Unrestricted/Invoke-Expression as a workaround.

Launch a child shell only after the local procedure is approved for use:

```powershell
& "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -NoExit
```

In the child shell, enter these local checks directly (no nested native `-Command` quoting):

```powershell
Get-ExecutionPolicy -List
if((Get-ExecutionPolicy -Scope MachinePolicy) -ne 'Undefined' -or (Get-ExecutionPolicy -Scope UserPolicy) -ne 'Undefined' -or (Get-ExecutionPolicy) -ne 'RemoteSigned'){throw 'STOP: unexpected child policy; exit this child'}
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
```

Expected child result: **Process=RemoteSigned**, effective RemoteSigned; persistent four scopes unchanged. The launch/checks do not invoke the harness, create a private directory, connect to Supabase or prompt for credentials. No profile scripts load. All commands entered afterward must still be individually within the owner-authorized stage. Verify the reviewed hashes again before running scripts. Do not leave this shell open for unrelated work.

In the child, type `exit` when finished. Back in the original parent shell:

```powershell
foreach($scope in $policyScopes){
  if([string](Get-ExecutionPolicy -Scope $scope) -ne $policiesBefore[$scope]){throw 'STOP: policy differs from parent baseline'}
}
Get-ExecutionPolicy -List
```

Expected: every parent scope equals its prior value; with the observed defaults, effective Restricted again. No Set-ExecutionPolicy, policy registry write or system/user configuration change is needed. The child uses a process environment setting that expires when it exits; do not launch unrelated child processes from it. A Group Policy, execution-control/antimalware restriction or unexpected policy result is a stop condition, not a reason to escalate or disable controls.

This procedure was researched against Microsoft documentation and syntax-checked locally. The RemoteSigned child shell was **not launched** during preparation. Actual owner-session behavior, script provenance and full private launcher execution remain pre-use checks.
