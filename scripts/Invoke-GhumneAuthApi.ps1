param(
  [ValidateSet('PrepareDirectory','Initialize','Status','CleanupInventory','UpdateSettings','ExportSql','ImportSnapshot','Run')][string]$Action='Status',
  [string]$RunId,
  [ValidateSet('public-signup','server-accounts','api-security','revocation-read','cleanup-auth','snapshot','provision-roles','cleanup-roles','cleanup-application')][string]$Stage='snapshot',
  [ValidateSet('current','after-provision','after-revoke','after-remove','after-auth-delete')][string]$Phase='current',
  [string]$ConfigFile,
  [string]$ApprovalFile,
  [string]$OutputFile,
  [string]$ErrorFile,
  [int]$NativeExitCode=-1,
  [switch]$Execute
)
# HELD PREPARATION. Never run hosted stages without their separate owner approval.
# No psql/CLI/network call occurs here except the explicitly selected Node HTTP stage.
$ErrorActionPreference='Stop'
$expectedSid='S-1-5-21-4050626127-617017809-3330928846-1001'
$privateRoot='C:\Users\Acer\Documents\Supabase\GhumneAuthApi'
$repoRoot='C:\Users\Acer\Desktop\CODE\GhumneAd'
$plainBytes=$null
$publicKey=$null
$adminKey=$null

function Assert-NoReparse([string]$Target) {
  $entry=[IO.Path]::GetFullPath($Target)
  while($entry) {
    if(Test-Path -LiteralPath $entry) {
      if((Get-Item -LiteralPath $entry -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'STOP: reparse path'}
    }
    $parent=[IO.Directory]::GetParent($entry)
    if($null -eq $parent){break}
    $entry=$parent.FullName
  }
}
function Assert-PrivateAcl([string]$Target) {
  $acl=Get-Acl -LiteralPath $Target
  $owner=$acl.GetOwner([Security.Principal.SecurityIdentifier]).Value
  if($owner -ne $expectedSid -or -not $acl.AreAccessRulesProtected){throw 'STOP: private ownership/ACL guard'}
  foreach($rule in $acl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier])) {
    if($rule.AccessControlType -eq 'Allow' -and $rule.IdentityReference.Value -notin @($expectedSid,'S-1-5-18')){throw 'STOP: unexpected private access'}
  }
}
function Read-PrivateJson([string]$Target) {
  $resolved=[IO.Path]::GetFullPath($Target)
  if(-not $resolved.StartsWith($privateRoot+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'STOP: private input path'}
  Assert-NoReparse $resolved
  return (Get-Content -LiteralPath $resolved -Raw -Encoding UTF8 | ConvertFrom-Json)
}
function Read-Hidden([string]$Prompt) {
  $secure=Read-Host $Prompt -AsSecureString
  $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try{return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);$secure.Dispose()}
}
try {
  if([Security.Principal.WindowsIdentity]::GetCurrent().User.Value -ne $expectedSid){throw 'STOP: Windows account changed'}
  if([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')) -ne $repoRoot){throw 'STOP: checkout changed'}
  if($env:NODE_OPTIONS -or $env:NODE_DEBUG -or $env:NODE_TLS_REJECT_UNAUTHORIZED -or $env:NODE_EXTRA_CA_CERTS -or $env:NODE_USE_ENV_PROXY){throw 'STOP: unreviewed Node startup/debug/TLS override'}
  Assert-NoReparse $repoRoot
  Assert-NoReparse $privateRoot
  if($Action -eq 'PrepareDirectory') {
    if(-not(Test-Path -LiteralPath $privateRoot)) {
      [void][IO.Directory]::CreateDirectory($privateRoot)
      $acl=New-Object Security.AccessControl.DirectorySecurity
      $acl.SetAccessRuleProtection($true,$false)
      $acl.SetOwner((New-Object Security.Principal.SecurityIdentifier($expectedSid)))
      foreach($sid in @($expectedSid,'S-1-5-18')) {
        $rule=New-Object Security.AccessControl.FileSystemAccessRule($sid,'FullControl','ContainerInherit,ObjectInherit','None','Allow')
        [void]$acl.AddAccessRule($rule)
      }
      Set-Acl -LiteralPath $privateRoot -AclObject $acl
    }
    Assert-PrivateAcl $privateRoot
    Write-Output 'Private local directory prepared. No hosted connection or credential prompt.'
    exit 0
  }
  Assert-PrivateAcl $privateRoot
  $node=(Get-Command node.exe -ErrorAction Stop).Source
  $version=& $node --version
  if($LASTEXITCODE -ne 0 -or $version -notmatch '^v24\.'){throw 'STOP: Node24 required'}
  $frame=@{action='';runId=$RunId}
  if($Action -eq 'Initialize') {
    $frame.action='initialize'
    $frame.config=Read-PrivateJson $ConfigFile
  } else {
    if($RunId -notmatch '^ghumne-authapi-\d{8}T\d{6}Z-[a-f0-9]{16}$'){throw 'STOP: run identifier'}
    $runDirectory=Join-Path $privateRoot $RunId
    Assert-NoReparse $runDirectory
    $packetFile=Join-Path $runDirectory 'runtime.dpapi'
    Assert-NoReparse $packetFile
    $cipher=[Convert]::FromBase64String([IO.File]::ReadAllText($packetFile))
    Add-Type -AssemblyName System.Security
    $entropy=[Text.Encoding]::UTF8.GetBytes('ghumne-enyfguwoqhcprqeuhain-authapi-v1')
    $plainBytes=[Security.Cryptography.ProtectedData]::Unprotect($cipher,$entropy,[Security.Cryptography.DataProtectionScope]::CurrentUser)
    $frame.packet=([Text.Encoding]::UTF8.GetString($plainBytes) | ConvertFrom-Json)
    $frame.packetSha256=(Get-FileHash -LiteralPath $packetFile -Algorithm SHA256).Hash.ToLowerInvariant()
    if($Action -eq 'Status'){$frame.action='status'}
    if($Action -eq 'CleanupInventory'){$frame.action='cleanup-inventory'}
    if($Action -eq 'UpdateSettings'){$frame.action='update-settings';$frame.config=Read-PrivateJson $ConfigFile}
    if($Action -eq 'ExportSql'){$frame.action='export-sql';$frame.stage=$Stage;$frame.phase=$Phase}
    if($Action -eq 'ImportSnapshot'){$frame.action='import-snapshot';$frame.phase=$Phase;$frame.outputFile=$OutputFile;$frame.errorFile=$ErrorFile;$frame.nativeExitCode=$NativeExitCode}
    if($Action -eq 'Run') {
      if(-not $Execute -or $Stage -notin @('public-signup','server-accounts','api-security','revocation-read','cleanup-auth')){throw 'STOP: explicit allowed HTTP stage required'}
      $frame.action='execute';$frame.stage=$Stage;$frame.executeHosted=$true
      $frame.approval=Read-PrivateJson $ApprovalFile
      # All credentials are masked input, not arguments, environment or files.
      $publicKey=Read-Hidden 'Existing Ghumne public API key (hidden; never sent in chat)'
      $frame.publicKey=$publicKey
      if($Stage -in @('server-accounts','api-security','cleanup-auth')) {
        $adminKey=Read-Hidden 'Existing Ghumne server-only Auth Admin key (hidden; never sent in chat)'
        $frame.adminKey=$adminKey
      }
    }
  }
  $info=New-Object Diagnostics.ProcessStartInfo
  $info.FileName=$node
  $info.Arguments='"'+(Join-Path $repoRoot 'scripts\ghumne-auth-api.mjs')+'" private-driver'
  $info.WorkingDirectory=$repoRoot
  $info.UseShellExecute=$false
  $info.CreateNoWindow=$true
  $info.RedirectStandardInput=$true
  $info.RedirectStandardOutput=$true
  $info.RedirectStandardError=$true
  # Windows PowerShell 5.1/.NET Framework has no StandardInputEncoding property.
  # ASCII JSON escapes preserve Unicode private inputs through the default pipe encoding.
  $process=New-Object Diagnostics.Process
  $process.StartInfo=$info
  [void]$process.Start()
  $errors=$process.StandardError.ReadToEndAsync()
  $json=($frame | ConvertTo-Json -Depth 30 -Compress)
  $json=[regex]::Replace($json,'[^\x00-\x7F]',{param($m) '\u'+([int][char]$m.Value).ToString('x4')})
  $process.StandardInput.Write($json)
  $process.StandardInput.Close()
  while(-not $process.StandardOutput.EndOfStream){$line=$process.StandardOutput.ReadLine();if($line){Write-Output $line}}
  $process.WaitForExit()
  $diagnostic=$errors.GetAwaiter().GetResult()
  if($diagnostic -or $process.ExitCode -ne 0){throw 'STOP: child failed; inspect only redacted receipt. Do not retry'}
} catch {
  # Never print exception details: malformed private JSON/native errors may contain secrets.
  Write-Output 'STOP: local guard or stage failed. No automatic retry. Preserve the encrypted packet and use read-only inspection.'
  exit 1
} finally {
  if($null -ne $plainBytes){[Array]::Clear($plainBytes,0,$plainBytes.Length)}
  $publicKey=$null;$adminKey=$null;$frame=$null
}
