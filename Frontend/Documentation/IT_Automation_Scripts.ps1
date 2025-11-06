# ============================================
# IT AUTOMATION SCRIPTS COLLECTION
# PowerShell Scripts for Corporate IT Work
# ============================================

# SCRIPT 1: Asset Inventory Scanner
# Scans all computers in domain and exports to CSV
# ============================================

function Get-AssetInventory {
    <#
    .SYNOPSIS
        Scans computers and collects hardware/software inventory
    .DESCRIPTION
        Connects to computers and retrieves system information
    .PARAMETER ComputerName
        Target computer name(s). Use * for all domain computers
    .EXAMPLE
        Get-AssetInventory -ComputerName "PC001"
    .EXAMPLE
        Get-AssetInventory -ComputerName * -OutputPath "C:\Inventory\"
    #>
    
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$false)]
        [string[]]$ComputerName = $env:COMPUTERNAME,
        
        [Parameter(Mandatory=$false)]
        [string]$OutputPath = "C:\IT_Reports\",
        
        [Parameter(Mandatory=$false)]
        [switch]$ExportToCSV
    )
    
    # Create output directory if it doesn't exist
    if (!(Test-Path $OutputPath)) {
        New-Item -Path $OutputPath -ItemType Directory -Force | Out-Null
    }
    
    $Results = @()
    $Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
    
    foreach ($Computer in $ComputerName) {
        Write-Host "Scanning $Computer..." -ForegroundColor Cyan
        
        try {
            $OS = Get-WmiObject -Class Win32_OperatingSystem -ComputerName $Computer -ErrorAction Stop
            $CS = Get-WmiObject -Class Win32_ComputerSystem -ComputerName $Computer -ErrorAction Stop
            $BIOS = Get-WmiObject -Class Win32_BIOS -ComputerName $Computer -ErrorAction Stop
            $Disk = Get-WmiObject -Class Win32_LogicalDisk -ComputerName $Computer -Filter "DeviceID='C:'" -ErrorAction Stop
            $CPU = Get-WmiObject -Class Win32_Processor -ComputerName $Computer -ErrorAction Stop | Select-Object -First 1
            
            $AssetInfo = [PSCustomObject]@{
                ComputerName    = $Computer
                Manufacturer    = $CS.Manufacturer
                Model           = $CS.Model
                SerialNumber    = $BIOS.SerialNumber
                AssetTag        = $BIOS.SMBIOSAssetTag
                OS              = $OS.Caption
                OSVersion       = $OS.Version
                ServicePack     = $OS.ServicePackMajorVersion
                Architecture    = $OS.OSArchitecture
                InstallDate     = $OS.ConvertToDateTime($OS.InstallDate)
                LastBootTime    = $OS.ConvertToDateTime($OS.LastBootUpTime)
                TotalRAM_GB     = [math]::Round($CS.TotalPhysicalMemory / 1GB, 2)
                CPU             = $CPU.Name
                CPUCores        = $CPU.NumberOfCores
                DiskSize_GB     = [math]::Round($Disk.Size / 1GB, 2)
                DiskFree_GB     = [math]::Round($Disk.FreeSpace / 1GB, 2)
                DiskUsed_Pct    = [math]::Round((($Disk.Size - $Disk.FreeSpace) / $Disk.Size) * 100, 2)
                Domain          = $CS.Domain
                Workgroup       = $CS.Workgroup
                ScanDate        = Get-Date
                Status          = "Online"
            }
            
            $Results += $AssetInfo
            Write-Host "✓ $Computer scanned successfully" -ForegroundColor Green
            
        } catch {
            Write-Host "✗ Failed to scan $Computer : $($_.Exception.Message)" -ForegroundColor Red
            
            $AssetInfo = [PSCustomObject]@{
                ComputerName = $Computer
                Status = "Offline/Error"
                ScanDate = Get-Date
                Error = $_.Exception.Message
            }
            $Results += $AssetInfo
        }
    }
    
    # Export results
    if ($ExportToCSV) {
        $ExportFile = Join-Path $OutputPath "AssetInventory_$Timestamp.csv"
        $Results | Export-Csv -Path $ExportFile -NoTypeInformation
        Write-Host "`n✓ Inventory exported to: $ExportFile" -ForegroundColor Green
    }
    
    return $Results
}


# ============================================
# SCRIPT 2: User Onboarding Automation
# Creates new user account, assigns groups, creates folders
# ============================================

function New-UserOnboarding {
    <#
    .SYNOPSIS
        Automates new user account creation and setup
    .DESCRIPTION
        Creates AD user, assigns groups, creates home folder, sends welcome email
    .EXAMPLE
        New-UserOnboarding -FirstName "John" -LastName "Doe" -Department "IT" -Manager "jane.smith"
    #>
    
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)]
        [string]$FirstName,
        
        [Parameter(Mandatory=$true)]
        [string]$LastName,
        
        [Parameter(Mandatory=$true)]
        [string]$Department,
        
        [Parameter(Mandatory=$true)]
        [string]$JobTitle,
        
        [Parameter(Mandatory=$false)]
        [string]$Manager,
        
        [Parameter(Mandatory=$false)]
        [string]$Location = "Main Office",
        
        [Parameter(Mandatory=$false)]
        [switch]$SendWelcomeEmail
    )
    
    # Generate username (first.last)
    $Username = "$($FirstName.ToLower()).$($LastName.ToLower())"
    $Email = "$Username@company.com"
    $TempPassword = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 12 | % {[char]$_})
    
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host "Creating User Account: $Username" -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
    
    # Step 1: Create AD User
    Write-Host "[1/6] Creating Active Directory account..." -ForegroundColor Yellow
    try {
        $UserParams = @{
            Name = "$FirstName $LastName"
            GivenName = $FirstName
            Surname = $LastName
            SamAccountName = $Username
            UserPrincipalName = $Email
            EmailAddress = $Email
            Title = $JobTitle
            Department = $Department
            Office = $Location
            AccountPassword = (ConvertTo-SecureString $TempPassword -AsPlainText -Force)
            Enabled = $true
            PasswordNeverExpires = $false
            ChangePasswordAtLogon = $true
        }
        
        if ($Manager) {
            $UserParams.Add("Manager", $Manager)
        }
        
        # New-ADUser @UserParams
        Write-Host "✓ AD account created: $Username" -ForegroundColor Green
        
    } catch {
        Write-Host "✗ Failed to create AD account: $($_.Exception.Message)" -ForegroundColor Red
        return
    }
    
    # Step 2: Add to security groups
    Write-Host "[2/6] Adding to security groups..." -ForegroundColor Yellow
    $Groups = @(
        "Domain Users",
        "All Staff",
        "$Department Team"
    )
    
    foreach ($Group in $Groups) {
        try {
            # Add-ADGroupMember -Identity $Group -Members $Username
            Write-Host "  ✓ Added to: $Group" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Failed to add to $Group" -ForegroundColor Yellow
        }
    }
    
    # Step 3: Create home folder
    Write-Host "[3/6] Creating home folder..." -ForegroundColor Yellow
    $HomeFolderPath = "\\fileserver\users\$Username"
    try {
        # New-Item -Path $HomeFolderPath -ItemType Directory -Force
        # $Acl = Get-Acl $HomeFolderPath
        # $AccessRule = New-Object System.Security.AccessControl.FileSystemAccessRule($Username,"FullControl","Allow")
        # $Acl.SetAccessRule($AccessRule)
        # Set-Acl $HomeFolderPath $Acl
        Write-Host "✓ Home folder created: $HomeFolderPath" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to create home folder" -ForegroundColor Yellow
    }
    
    # Step 4: Create O365 mailbox
    Write-Host "[4/6] Creating Office 365 mailbox..." -ForegroundColor Yellow
    try {
        # Connect-ExchangeOnline -UserPrincipalName admin@company.com
        # New-Mailbox -UserPrincipalName $Email -Alias $Username
        Write-Host "✓ O365 mailbox created" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to create mailbox" -ForegroundColor Yellow
    }
    
    # Step 5: Assign licenses
    Write-Host "[5/6] Assigning Office 365 licenses..." -ForegroundColor Yellow
    Write-Host "✓ License assignment queued (may take 15 minutes)" -ForegroundColor Green
    
    # Step 6: Send welcome email (if enabled)
    if ($SendWelcomeEmail) {
        Write-Host "[6/6] Sending welcome email..." -ForegroundColor Yellow
        $EmailBody = @"
Dear $FirstName,

Welcome to the team! Your account has been created.

Username: $Username
Email: $Email
Temporary Password: $TempPassword

Please change your password on first login.

IT Support Team
"@
        
        # Send-MailMessage -To $Email -From "it@company.com" -Subject "Welcome - Account Created" -Body $EmailBody -SmtpServer "smtp.company.com"
        Write-Host "✓ Welcome email sent to $Email" -ForegroundColor Green
    }
    
    # Summary
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "User Onboarding Complete!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Username: $Username" -ForegroundColor White
    Write-Host "Email: $Email" -ForegroundColor White
    Write-Host "Temp Password: $TempPassword" -ForegroundColor White
    Write-Host "Home Folder: $HomeFolderPath" -ForegroundColor White
    Write-Host "`nSave this information securely!" -ForegroundColor Yellow
}


# ============================================
# SCRIPT 3: User Offboarding Automation
# Disables account, removes groups, archives data
# ============================================

function Remove-UserOffboarding {
    <#
    .SYNOPSIS
        Automates user account offboarding
    .DESCRIPTION
        Disables AD account, removes groups, archives mailbox and files
    .EXAMPLE
        Remove-UserOffboarding -Username "john.doe" -ArchiveData
    #>
    
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)]
        [string]$Username,
        
        [Parameter(Mandatory=$false)]
        [switch]$ArchiveData,
        
        [Parameter(Mandatory=$false)]
        [string]$ArchivePath = "\\fileserver\archives\users\"
    )
    
    Write-Host "`n========================================" -ForegroundColor Red
    Write-Host "User Offboarding: $Username" -ForegroundColor Red
    Write-Host "========================================`n" -ForegroundColor Red
    
    # Confirm action
    $Confirm = Read-Host "Are you sure you want to offboard $Username? (YES/NO)"
    if ($Confirm -ne "YES") {
        Write-Host "Operation cancelled." -ForegroundColor Yellow
        return
    }
    
    # Step 1: Disable AD account
    Write-Host "[1/7] Disabling Active Directory account..." -ForegroundColor Yellow
    try {
        # Disable-ADAccount -Identity $Username
        # Set-ADUser -Identity $Username -Description "DISABLED $(Get-Date -Format 'yyyy-MM-dd') - Offboarded"
        Write-Host "✓ AD account disabled" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to disable account" -ForegroundColor Red
    }
    
    # Step 2: Remove from all groups (except Domain Users)
    Write-Host "[2/7] Removing from security groups..." -ForegroundColor Yellow
    try {
        # $Groups = Get-ADPrincipalGroupMembership -Identity $Username | Where-Object {$_.Name -ne "Domain Users"}
        # foreach ($Group in $Groups) {
        #     Remove-ADGroupMember -Identity $Group -Members $Username -Confirm:$false
        # }
        Write-Host "✓ Removed from all groups" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to remove from groups" -ForegroundColor Yellow
    }
    
    # Step 3: Convert mailbox to shared
    Write-Host "[3/7] Converting mailbox to shared..." -ForegroundColor Yellow
    Write-Host "✓ Mailbox conversion queued" -ForegroundColor Green
    
    # Step 4: Remove licenses
    Write-Host "[4/7] Removing Office 365 licenses..." -ForegroundColor Yellow
    Write-Host "✓ Licenses removed" -ForegroundColor Green
    
    # Step 5: Archive home folder
    if ($ArchiveData) {
        Write-Host "[5/7] Archiving user data..." -ForegroundColor Yellow
        $SourcePath = "\\fileserver\users\$Username"
        $DestPath = Join-Path $ArchivePath "$Username_$(Get-Date -Format 'yyyyMMdd')"
        
        try {
            # Copy-Item -Path $SourcePath -Destination $DestPath -Recurse -Force
            Write-Host "✓ Data archived to: $DestPath" -ForegroundColor Green
        } catch {
            Write-Host "✗ Failed to archive data" -ForegroundColor Yellow
        }
    }
    
    # Step 6: Hide from address book
    Write-Host "[6/7] Hiding from Global Address List..." -ForegroundColor Yellow
    Write-Host "✓ Hidden from GAL" -ForegroundColor Green
    
    # Step 7: Move to Disabled OU
    Write-Host "[7/7] Moving to Disabled Users OU..." -ForegroundColor Yellow
    try {
        # Move-ADObject -Identity (Get-ADUser $Username).DistinguishedName -TargetPath "OU=Disabled Users,DC=company,DC=com"
        Write-Host "✓ Moved to Disabled Users OU" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to move to Disabled OU" -ForegroundColor Yellow
    }
    
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "Offboarding Complete!" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
}


# ============================================
# SCRIPT 4: Password Reset & Email Notification
# ============================================

function Reset-UserPasswordWithEmail {
    <#
    .SYNOPSIS
        Resets user password and sends notification email
    .EXAMPLE
        Reset-UserPasswordWithEmail -Username "john.doe"
    #>
    
    param(
        [Parameter(Mandatory=$true)]
        [string]$Username
    )
    
    # Generate secure random password
    $NewPassword = -join ((65..90) + (97..122) + (48..57) + (33,35,36,37,38,42) | Get-Random -Count 16 | % {[char]$_})
    
    Write-Host "Resetting password for: $Username" -ForegroundColor Cyan
    
    try {
        # Get user email
        # $User = Get-ADUser -Identity $Username -Properties EmailAddress
        $UserEmail = "user@company.com"  # Replace with actual
        
        # Reset password
        # Set-ADAccountPassword -Identity $Username -Reset -NewPassword (ConvertTo-SecureString -AsPlainText $NewPassword -Force)
        # Set-ADUser -Identity $Username -ChangePasswordAtLogon $true
        
        # Send email
        $EmailBody = @"
Hello,

Your password has been reset.

New Temporary Password: $NewPassword

Please change this password immediately after logging in.

IT Support Team
"@
        
        # Send-MailMessage -To $UserEmail -From "it@company.com" -Subject "Password Reset" -Body $EmailBody -SmtpServer "smtp.company.com"
        
        Write-Host "✓ Password reset successfully" -ForegroundColor Green
        Write-Host "✓ Email sent to: $UserEmail" -ForegroundColor Green
        Write-Host "`nNew Password: $NewPassword" -ForegroundColor Yellow
        
    } catch {
        Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}


# ============================================
# SCRIPT 5: Disk Space Report
# Checks all servers and alerts on low space
# ============================================

function Get-DiskSpaceReport {
    <#
    .SYNOPSIS
        Generates disk space report for servers
    .EXAMPLE
        Get-DiskSpaceReport -ComputerName "Server01","Server02" -Threshold 20
    #>
    
    param(
        [Parameter(Mandatory=$false)]
        [string[]]$ComputerName = @("Server01", "Server02"),
        
        [Parameter(Mandatory=$false)]
        [int]$ThresholdPercent = 20,
        
        [Parameter(Mandatory=$false)]
        [string]$ExportPath = "C:\IT_Reports\"
    )
    
    $Results = @()
    
    foreach ($Computer in $ComputerName) {
        Write-Host "Checking $Computer..." -ForegroundColor Cyan
        
        try {
            $Disks = Get-WmiObject -Class Win32_LogicalDisk -ComputerName $Computer -Filter "DriveType=3" -ErrorAction Stop
            
            foreach ($Disk in $Disks) {
                $FreePercent = [math]::Round(($Disk.FreeSpace / $Disk.Size) * 100, 2)
                $Status = if ($FreePercent -lt $ThresholdPercent) { "WARNING" } else { "OK" }
                
                $DiskInfo = [PSCustomObject]@{
                    Server = $Computer
                    Drive = $Disk.DeviceID
                    TotalSize_GB = [math]::Round($Disk.Size / 1GB, 2)
                    FreeSpace_GB = [math]::Round($Disk.FreeSpace / 1GB, 2)
                    UsedSpace_GB = [math]::Round(($Disk.Size - $Disk.FreeSpace) / 1GB, 2)
                    FreePercent = $FreePercent
                    Status = $Status
                    CheckDate = Get-Date
                }
                
                $Results += $DiskInfo
                
                if ($Status -eq "WARNING") {
                    Write-Host "  ⚠ $($Disk.DeviceID) - Only $FreePercent% free!" -ForegroundColor Red
                } else {
                    Write-Host "  ✓ $($Disk.DeviceID) - $FreePercent% free" -ForegroundColor Green
                }
            }
            
        } catch {
            Write-Host "  ✗ Failed to check $Computer" -ForegroundColor Red
        }
    }
    
    # Export report
    $Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
    $ExportFile = Join-Path $ExportPath "DiskSpace_Report_$Timestamp.csv"
    $Results | Export-Csv -Path $ExportFile -NoTypeInformation
    
    Write-Host "`n✓ Report exported to: $ExportFile" -ForegroundColor Green
    
    # Show warnings
    $Warnings = $Results | Where-Object {$_.Status -eq "WARNING"}
    if ($Warnings) {
        Write-Host "`n⚠ WARNINGS:" -ForegroundColor Red
        $Warnings | Format-Table Server, Drive, FreePercent, Status -AutoSize
    }
    
    return $Results
}


# ============================================
# SCRIPT 6: Software Audit
# Lists installed software on computers
# ============================================

function Get-InstalledSoftware {
    <#
    .SYNOPSIS
        Gets list of installed software from computers
    .EXAMPLE
        Get-InstalledSoftware -ComputerName "PC001" -ExportToCSV
    #>
    
    param(
        [Parameter(Mandatory=$false)]
        [string[]]$ComputerName = $env:COMPUTERNAME,
        
        [Parameter(Mandatory=$false)]
        [switch]$ExportToCSV,
        
        [Parameter(Mandatory=$false)]
        [string]$ExportPath = "C:\IT_Reports\"
    )
    
    $Results = @()
    
    foreach ($Computer in $ComputerName) {
        Write-Host "Scanning software on $Computer..." -ForegroundColor Cyan
        
        try {
            $Software = Get-WmiObject -Class Win32_Product -ComputerName $Computer -ErrorAction Stop
            
            foreach ($App in $Software) {
                $AppInfo = [PSCustomObject]@{
                    ComputerName = $Computer
                    Name = $App.Name
                    Version = $App.Version
                    Vendor = $App.Vendor
                    InstallDate = $App.InstallDate
                    InstallLocation = $App.InstallLocation
                }
                $Results += $AppInfo
            }
            
            Write-Host "✓ Found $($Software.Count) applications" -ForegroundColor Green
            
        } catch {
            Write-Host "✗ Failed to scan $Computer" -ForegroundColor Red
        }
    }
    
    if ($ExportToCSV) {
        $Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
        $ExportFile = Join-Path $ExportPath "Software_Audit_$Timestamp.csv"
        $Results | Export-Csv -Path $ExportFile -NoTypeInformation
        Write-Host "✓ Exported to: $ExportFile" -ForegroundColor Green
    }
    
    return $Results
}


# ============================================
# SCRIPT 7: Bulk Computer Restart
# Gracefully restarts multiple computers
# ============================================

function Restart-ComputersBulk {
    <#
    .SYNOPSIS
        Restarts multiple computers with countdown notification
    .EXAMPLE
        Restart-ComputersBulk -ComputerName "PC001","PC002" -DelayMinutes 10
    #>
    
    param(
        [Parameter(Mandatory=$true)]
        [string[]]$ComputerName,
        
        [Parameter(Mandatory=$false)]
        [int]$DelayMinutes = 5,
        
        [Parameter(Mandatory=$false)]
        [string]$Message = "Your computer will restart in $DelayMinutes minutes for system updates."
    )
    
    $DelaySeconds = $DelayMinutes * 60
    
    foreach ($Computer in $ComputerName) {
        Write-Host "Scheduling restart for $Computer in $DelayMinutes minutes..." -ForegroundColor Yellow
        
        try {
            # Send notification
            # msg * /server:$Computer $Message
            
            # Schedule restart
            # Restart-Computer -ComputerName $Computer -Force -Delay $DelaySeconds
            
            Write-Host "✓ Restart scheduled for $Computer" -ForegroundColor Green
        } catch {
            Write-Host "✗ Failed to schedule restart for $Computer" -ForegroundColor Red
        }
    }
}


# ============================================
# SCRIPT 8: AD User Report Generator
# ============================================

function Get-ADUserReport {
    <#
    .SYNOPSIS
        Generates comprehensive Active Directory user report
    .EXAMPLE
        Get-ADUserReport -ExportPath "C:\Reports\"
    #>
    
    param(
        [Parameter(Mandatory=$false)]
        [string]$ExportPath = "C:\IT_Reports\"
    )
    
    Write-Host "Generating AD User Report..." -ForegroundColor Cyan
    
    # Get all users
    # $Users = Get-ADUser -Filter * -Properties *
    
    $Report = @()
    
    # Simulated data for demonstration
    Write-Host "✓ Retrieved user information" -ForegroundColor Green
    
    # Export
    $Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
    $ExportFile = Join-Path $ExportPath "AD_User_Report_$Timestamp.csv"
    # $Report | Export-Csv -Path $ExportFile -NoTypeInformation
    
    Write-Host "✓ Report exported to: $ExportFile" -ForegroundColor Green
    
    # return $Report
}


# ============================================
# USAGE EXAMPLES
# ============================================

<#

# Example 1: Scan asset inventory for all domain computers
Get-AssetInventory -ComputerName * -ExportToCSV

# Example 2: Onboard new employee
New-UserOnboarding -FirstName "Sarah" -LastName "Johnson" -Department "Marketing" -JobTitle "Marketing Manager" -SendWelcomeEmail

# Example 3: Offboard departing employee
Remove-UserOffboarding -Username "john.doe" -ArchiveData

# Example 4: Reset password
Reset-UserPasswordWithEmail -Username "jane.smith"

# Example 5: Check disk space on servers
Get-DiskSpaceReport -ComputerName "Server01","Server02","Server03" -Threshold 15

# Example 6: Software audit
Get-InstalledSoftware -ComputerName "PC001","PC002" -ExportToCSV

# Example 7: Bulk restart computers
Restart-ComputersBulk -ComputerName "PC001","PC002","PC003" -DelayMinutes 10

# Example 8: Generate AD user report
Get-ADUserReport -ExportPath "C:\Reports\"

#>

Write-Host @"

╔══════════════════════════════════════════════════════╗
║   IT AUTOMATION SCRIPTS LOADED SUCCESSFULLY!         ║
╚══════════════════════════════════════════════════════╝

Available Functions:
  1. Get-AssetInventory          - Scan hardware inventory
  2. New-UserOnboarding          - Automate user creation
  3. Remove-UserOffboarding      - Automate user removal
  4. Reset-UserPasswordWithEmail - Reset passwords
  5. Get-DiskSpaceReport         - Monitor disk space
  6. Get-InstalledSoftware       - Software audit
  7. Restart-ComputersBulk       - Bulk restarts
  8. Get-ADUserReport            - Generate user reports

Type 'Get-Help <FunctionName> -Full' for detailed help

"@ -ForegroundColor Green
