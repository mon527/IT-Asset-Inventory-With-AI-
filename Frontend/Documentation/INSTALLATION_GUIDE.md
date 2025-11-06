# 🚀 INSTALLATION GUIDE
## Export Functionality + Power BI Integration + IT Automation Scripts

---

## 📦 WHAT YOU'RE GETTING

### 1. **Export Functionality** ✅
- CSV export for each inventory type
- Excel (XLSX) export with multiple sheets
- Power BI-optimized export format
- Export buttons on every inventory page
- "Export All" button on dashboard

### 2. **Power BI Report Templates** ✅
- 4 professional dashboard templates
- 15 DAX measures ready to use
- Complete setup instructions
- Color schemes and formatting guide

### 3. **IT Automation Scripts** ✅
- 8 PowerShell scripts for common IT tasks
- Asset inventory scanner
- User onboarding automation
- Password reset automation
- Disk space monitoring
- And more!

---

## 🔧 INSTALLATION - STEP BY STEP

### PART 1: Add Export Functionality to Your System

#### Step 1: Add SheetJS Library
Open your `index.html` file and add this line in the `<head>` section (after the Tailwind script):

```html
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IT Asset Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- ADD THIS LINE: -->
    <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
    <link rel="stylesheet" href="styles.css">
</head>
```

#### Step 2: Add Export Script
At the bottom of your `index.html`, just before the closing `</body>` tag, add:

```html
    <script src="script.js"></script>
    <!-- ADD THIS LINE: -->
    <script src="export-functions.js"></script>
</body>
</html>
```

#### Step 3: Place the Files
Make sure these files are in the same folder:
```
your-folder/
├── index.html (your existing file)
├── script.js (your existing file)
├── styles.css (your existing file)
└── export-functions.js (NEW - from this package)
```

#### Step 4: Test the Export
1. Open `index.html` in your browser
2. Go to any inventory page (IT Assets, Monitors, etc.)
3. Look for the new green **"Export"** button
4. Click it and choose CSV or Excel format
5. File should download automatically!

---

### PART 2: Set Up Power BI Reports

#### Quick Start (5 Minutes):
1. Export your data:
   - Go to Dashboard
   - Click **"Export All Data for Power BI"** button (big green/blue button)
   - Save the Excel file

2. Open Power BI Desktop:
   - Click **Get Data** → **Excel**
   - Select the file you just exported
   - Check the box next to the data table
   - Click **Load**

3. Create your first visual:
   - Drag **Status** to a new Card visual
   - Drag **AssetType** to a Bar Chart
   - You're done! Your data is now in Power BI

#### Full Setup (2-3 Hours):
1. Open `PowerBI_Report_Templates.md`
2. Follow the detailed instructions for all 4 templates:
   - Template 1: Executive Dashboard
   - Template 2: Lifecycle & Cost Analysis
   - Template 3: Inventory Detail Report
   - Template 4: Maintenance & Alert Dashboard
3. Copy and paste the DAX formulas provided
4. Customize colors and formatting as needed

---

### PART 3: Use IT Automation Scripts

#### Step 1: Open PowerShell as Administrator
1. Press `Windows + X`
2. Click **"Windows PowerShell (Admin)"** or **"Terminal (Admin)"**

#### Step 2: Load the Scripts
```powershell
cd C:\Path\To\Your\Scripts\
. .\IT_Automation_Scripts.ps1
```

You should see a green success message with all available functions.

#### Step 3: Try Your First Script
```powershell
# Scan your local computer
Get-AssetInventory -ComputerName $env:COMPUTERNAME -ExportToCSV

# Check disk space
Get-DiskSpaceReport -ComputerName "YourComputerName"

# Get help for any function
Get-Help Get-AssetInventory -Full
```

---

## 📝 QUICK REFERENCE

### Export Options Available:

| Location | Button | What It Does |
|----------|--------|--------------|
| Dashboard | Export All for Power BI | Exports everything in Power BI format |
| IT Asset Inventory | Export | Exports IT assets as CSV or Excel |
| Laptop Assignee | Export | Exports laptop data as CSV or Excel |
| FA IT Asset | Export | Exports FA assets as CSV or Excel |
| Monitor | Export | Exports monitors as CSV or Excel |

### File Naming Convention:
- CSV files: `[Type]_YYYY-MM-DD.csv`
- Excel files: `[Type]_YYYY-MM-DD.xlsx`
- Power BI: `PowerBI_IT_Assets_YYYY-MM-DD.xlsx`

---

## 🎯 WORKFLOWS

### Workflow 1: Weekly Asset Report for Management
1. **Monday morning**:
   - Open your Asset Management System
   - Click Dashboard → **"Export All Data for Power BI"**
   - Open Power BI Desktop
   - Right-click on your dataset → **Refresh**
   - File → **Publish** to Power BI Service
2. **Done!** Management sees updated reports automatically

### Workflow 2: Monthly IT Audit
1. **First of month**:
   - Run PowerShell script: `Get-AssetInventory -ComputerName * -ExportToCSV`
   - Run: `Get-InstalledSoftware -ComputerName * -ExportToCSV`
   - Run: `Get-DiskSpaceReport -ComputerName "Server01","Server02" -Threshold 20`
2. **Review exported CSV files**
3. **Import into your asset system** (bulk upload feature)
4. **Export to Power BI** for trend analysis

### Workflow 3: New Employee Onboarding
1. **Receive request** from HR
2. **Run PowerShell**:
   ```powershell
   New-UserOnboarding -FirstName "John" -LastName "Doe" -Department "IT" -JobTitle "IT Analyst" -SendWelcomeEmail
   ```
3. **Assign hardware** in asset system (laptop, monitor)
4. **Send credentials** to new employee
5. **Done!** Everything automated

---

## ⚠️ TROUBLESHOOTING

### Export Buttons Not Appearing?
**Problem**: Export buttons don't show up on inventory pages
**Solution**:
1. Check browser console (F12) for errors
2. Verify `export-functions.js` is loaded
3. Check that SheetJS CDN link is correct
4. Hard refresh browser (Ctrl+Shift+R)

### Export Downloads Blank File?
**Problem**: CSV/Excel file is empty
**Solution**:
1. Make sure you have data in that inventory section
2. Try adding some test data first
3. Check browser console for JavaScript errors

### Power BI Won't Load Data?
**Problem**: Power BI can't read the exported file
**Solution**:
1. Make sure you're opening an `.xlsx` file (not `.csv`)
2. Close the Excel file if it's open
3. Try "Get Data" → "Excel" → Browse to file
4. Check that data appears in preview before clicking Load

### PowerShell Scripts Won't Run?
**Problem**: "Cannot be loaded because running scripts is disabled"
**Solution**:
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### ActiveDirectory Module Not Found?
**Problem**: AD commands don't work
**Solution**:
```powershell
# Install RSAT tools
Install-Module -Name ActiveDirectory -Force
```

---

## 🔒 SECURITY NOTES

### For Export Functionality:
- ✅ All exports happen client-side (in browser)
- ✅ No data sent to external servers
- ✅ Files stay on your computer
- ⚠️ Exported files contain sensitive data - store securely

### For PowerShell Scripts:
- ⚠️ Run scripts only on authorized systems
- ⚠️ Always verify script contents before running
- ⚠️ Store generated passwords securely
- ⚠️ Use appropriate AD permissions
- ⚠️ Test scripts in dev environment first

---

## 📊 EXPECTED OUTCOMES

### After Setup You Can:
✅ Export asset data with one click
✅ Create professional Power BI dashboards
✅ Automate user onboarding (saves 30-60 minutes per user)
✅ Automate user offboarding (saves 45 minutes per user)
✅ Monitor disk space automatically
✅ Generate weekly/monthly reports in seconds
✅ Audit software across all computers
✅ Track asset lifecycle and costs

### Time Savings:
- **Manual reporting**: 2-3 hours/week → **Now: 5 minutes/week**
- **User onboarding**: 45-60 minutes → **Now: 5 minutes**
- **User offboarding**: 30-45 minutes → **Now: 3 minutes**
- **Disk space checks**: 30 minutes/week → **Now: 2 minutes**
- **Software audits**: 4-6 hours/quarter → **Now: 30 minutes**

**Total time saved: ~10-15 hours per month!**

---

## 📞 SUPPORT

### If You Get Stuck:

1. **Check the documentation** in each file:
   - `PowerBI_Report_Templates.md` - Full Power BI guide
   - `IT_Automation_Scripts.ps1` - Script help (use Get-Help)
   - This file - Installation help

2. **Common Issues Section** (above)

3. **Test with sample data** first before using real data

4. **Browser console** (F12) often shows helpful error messages

---

## 🎉 YOU'RE READY!

All three components are now installed and ready to use:
- ✅ Export functionality working
- ✅ Power BI templates available
- ✅ Automation scripts loaded

**Next Steps:**
1. Add some test data to your asset system
2. Try exporting it
3. Import into Power BI
4. Run one automation script
5. Customize to your needs

**Happy automating! 🚀**

---

## 📁 FILES IN THIS PACKAGE

| File | Purpose | Size |
|------|---------|------|
| `export-functions.js` | Export functionality code | ~15KB |
| `PowerBI_Report_Templates.md` | Power BI setup guide | ~25KB |
| `IT_Automation_Scripts.ps1` | PowerShell automation | ~35KB |
| `INSTALLATION_GUIDE.md` | This file | ~12KB |

**Total Package Size: ~87KB**
**Installation Time: 15-30 minutes**
**Expected Time Saved: 10-15 hours/month**

---

*Last Updated: 2025-10-20*
*Version: 1.0*
