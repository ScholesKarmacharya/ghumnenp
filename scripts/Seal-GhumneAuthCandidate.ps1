param(
  [Parameter(Mandatory=$true)][string]$PacketRoot,
  [Parameter(Mandatory=$true)][string]$ExpectedSealSha256,
  [string]$ArchiveSha256
)
$ErrorActionPreference='Stop'
$workspace=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$target=[IO.Path]::GetFullPath($PacketRoot)
$relative=$target.Substring($workspace.Length).Replace('\','/')
if(-not $target.StartsWith($workspace+'\',[StringComparison]::OrdinalIgnoreCase) -or
   $relative -notmatch '^/build/auth-immutable-(candidates|verification)/ghumne-auth-\d{8}-[a-f0-9]{12}-[a-f0-9-]{36}$') { throw 'Unexpected new packet root' }
$seal=Join-Path $target 'seal.json'
if((Get-FileHash -LiteralPath $seal -Algorithm SHA256).Hash.ToLowerInvariant() -ne $ExpectedSealSha256){throw 'Seal hash mismatch'}
$items=@(Get-Item -LiteralPath $target)+@(Get-ChildItem -LiteralPath $target -Recurse -Force)
foreach($entry in $items){if($entry.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Linked packet input'}}
$protectedFiles=@($items | Where-Object { -not $_.PSIsContainer })
if($ArchiveSha256){
  if($relative -notmatch '/auth-immutable-candidates/'){throw 'Archive only belongs to application candidate'}
  $archive=$target+'.zip'
  if((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $ArchiveSha256){throw 'Archive hash mismatch'}
  $protectedFiles+=@(Get-Item -LiteralPath $archive)
  $protectedFiles+=@(Get-Item -LiteralPath ($archive+'.sha256'))
}
foreach($entry in $protectedFiles){$entry.Attributes=$entry.Attributes -bor [IO.FileAttributes]::ReadOnly}
$everyone=New-Object Security.Principal.SecurityIdentifier('S-1-1-0')
$inherit=[Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit'
$none=[Security.AccessControl.PropagationFlags]::None
$deny=[Security.AccessControl.FileSystemRights]'Write,Delete,DeleteSubdirectoriesAndFiles'
$acl=Get-Acl -LiteralPath $target
$acl.SetAccessRuleProtection($true,$false)
$acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($everyone,'ReadAndExecute',$inherit,$none,'Allow')))
$acl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($everyone,$deny,$inherit,$none,'Deny')))
Set-Acl -LiteralPath $target -AclObject $acl
if($ArchiveSha256){foreach($file in @(($target+'.zip'),($target+'.zip.sha256'))){
  $fileAcl=Get-Acl -LiteralPath $file
  $fileAcl.SetAccessRuleProtection($true,$false)
  $fileAcl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($everyone,'ReadAndExecute','Allow')))
  $fileAcl.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($everyone,$deny,'Deny')))
  Set-Acl -LiteralPath $file -AclObject $fileAcl
}}
$probe=Join-Path $target 'seal.json'
$denied=$false
try { $stream=[IO.File]::Open($probe,[IO.FileMode]::Open,[IO.FileAccess]::Write,[IO.FileShare]::Read);$stream.Dispose() }
catch [UnauthorizedAccessException] {$denied=$true}
if(-not $denied){throw 'Write access was not blocked'}
$createDenied=$false
try {
  $newProbe=Join-Path $target ('write-probe-'+[Guid]::NewGuid().ToString())
  $stream=[IO.File]::Open($newProbe,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write)
  $stream.Dispose()
} catch [UnauthorizedAccessException] {$createDenied=$true}
if(-not $createDenied){throw 'Directory creation was not blocked; preserve the failed packet'}
foreach($entry in $protectedFiles){if(-not((Get-Item -LiteralPath $entry.FullName -Force).Attributes -band [IO.FileAttributes]::ReadOnly)){throw 'Read-only attribute missing'}}
if((Get-FileHash -LiteralPath $seal -Algorithm SHA256).Hash.ToLowerInvariant() -ne $ExpectedSealSha256){throw 'Seal changed'}
[PSCustomObject]@{sealed=$true;packet=$target;ordinaryFiles=$protectedFiles.Count;writeOpenDenied=$denied;createDenied=$createDenied;policy='Read-only files; Everyone denied Write/Delete; ReadAndExecute retained; owner can deliberately change ACL'} | ConvertTo-Json -Compress
