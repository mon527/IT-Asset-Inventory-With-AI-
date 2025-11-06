# 📋 QUICK REFERENCE CARD
## IT Asset Management - Power BI - Automation Scripts

---

## 🚀 EXPORT FEATURES

### From Your Web Application:

**Export Single Inventory Type:**
1. Go to any inventory page (IT Assets, Monitors, etc.)
2. Click green **"Export"** button
3. Choose CSV or Excel (XLSX)

**Export Everything:**
1. Dashboard → **"Export All Data for Power BI"** button
2. Save file → Import to Power BI

---

## 📊 POWER BI - 3 STEPS

```
1. Get Data → Excel → Select exported file
2. Create visuals (drag & drop fields)
3. Publish to Power BI Service
```

### 4 Templates Available:
- Executive Dashboard
- Lifecycle & Cost Analysis
- Inventory Detail Report
- Maintenance & Alerts

---

## 🤖 AUTOMATION SCRIPTS

### Load Scripts:
```powershell
cd C:\Scripts
. .\IT_Automation_Scripts.ps1
```

### Common Commands:
```powershell
# Asset inventory
Get-AssetInventory -ComputerName "PC001" -ExportToCSV

# New user
New-UserOnboarding -FirstName "John" -LastName "Doe" -Department "IT" -JobTitle "Analyst"

# Offboard user
Remove-UserOffboarding -Username "john.doe" -ArchiveData

# Disk space
Get-DiskSpaceReport -ComputerName "Server01" -Threshold 20

# Software audit
Get-InstalledSoftware -ComputerName "PC001" -ExportToCSV
```

---

## ⚡ TIME SAVED

| Task | Before | After |
|------|--------|-------|
| Weekly reports | 2-3 hrs | 5 min |
| User onboarding | 45 min | 5 min |
| Disk checks | 30 min | 2 min |

**Monthly Savings: 10-15 hours**

---

## ⚠️ TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| Export not working | Check console (F12) |
| Power BI won't load | Use Excel not CSV |
| Scripts won't run | `Set-ExecutionPolicy RemoteSigned` |

---

**Keep this handy!** 📌
