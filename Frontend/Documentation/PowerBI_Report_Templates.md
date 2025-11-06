# 📊 Power BI Report Templates for IT Asset Management

## 🎯 Overview
This guide provides **4 ready-to-use Power BI report templates** specifically designed for IT Asset Management. Each template includes DAX formulas, visualizations, and step-by-step setup instructions.

---

## 📥 STEP 1: Import Your Data into Power BI

### Method 1: From Excel File (Recommended)
1. Open Power BI Desktop
2. Click **Get Data** > **Excel**
3. Select your exported file: `PowerBI_IT_Assets_YYYY-MM-DD.xlsx`
4. Check the table: **IT_Assets_PowerBI**
5. Click **Load**

### Method 2: From CSV File
1. Click **Get Data** > **Text/CSV**
2. Select your CSV file
3. Click **Transform Data** to clean if needed
4. Click **Close & Apply**

### Data Structure Expected:
```
AssetType | AssetID | AssetTag | Category | Brand | Model | SerialNumber | Status | 
Location | Department | AssignedTo | PurchaseDate | WarrantyExpiry | Cost | Vendor | Notes
```

---

## 📊 TEMPLATE 1: Executive Dashboard

### Visual Layout:
```
┌─────────────────────────────────────────────────────┐
│  IT Asset Management - Executive Dashboard         │
├──────────────┬──────────────┬──────────────┬────────┤
│ Total Assets │ In Use       │ Available    │ Maint. │
│   1,247      │    856       │    234       │   45   │
├──────────────┴──────────────┴──────────────┴────────┤
│                                                      │
│  [Bar Chart: Assets by Department]                  │
│                                                      │
├──────────────────────────┬───────────────────────────┤
│                          │                           │
│ [Pie: Status Breakdown]  │ [Assets by Type]          │
│                          │                           │
└──────────────────────────┴───────────────────────────┘
```

### Measures to Create (DAX):

#### 1. Total Assets
```dax
Total Assets = COUNTROWS('IT_Assets_PowerBI')
```

#### 2. Assets In Use
```dax
Assets In Use = 
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[Status] = "In Use"
)
```

#### 3. Available Assets
```dax
Available Assets = 
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[Status] = "Available"
)
```

#### 4. Assets in Maintenance
```dax
Maintenance Assets = 
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[Status] = "Maintenance"
)
```

#### 5. Retired Assets
```dax
Retired Assets = 
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[Status] = "Retired"
)
```

#### 6. Total Asset Value
```dax
Total Value = SUM('IT_Assets_PowerBI'[Cost])
```

#### 7. Average Asset Age (Days)
```dax
Avg Asset Age = 
VAR Today = TODAY()
RETURN
AVERAGEX(
    FILTER('IT_Assets_PowerBI', NOT(ISBLANK('IT_Assets_PowerBI'[PurchaseDate]))),
    DATEDIFF('IT_Assets_PowerBI'[PurchaseDate], Today, DAY)
)
```

### Visualizations:

1. **Card Visuals** (Top Row):
   - Total Assets (use measure)
   - Assets In Use (use measure)
   - Available Assets (use measure)
   - Maintenance Assets (use measure)

2. **Stacked Bar Chart** - Assets by Department:
   - Axis: Department
   - Values: Total Assets (measure)
   - Colors: Status

3. **Donut Chart** - Status Breakdown:
   - Legend: Status
   - Values: Total Assets (measure)
   - Colors: Custom (Green=In Use, Yellow=Available, Orange=Maintenance, Red=Retired)

4. **Clustered Column Chart** - Assets by Type:
   - Axis: AssetType
   - Values: Total Assets (measure)

---

## 📈 TEMPLATE 2: Asset Lifecycle & Cost Analysis

### Visual Layout:
```
┌─────────────────────────────────────────────────────┐
│  Asset Lifecycle & Cost Analysis                   │
├──────────────┬──────────────┬──────────────┬────────┤
│ Total Value  │ Avg Cost     │ Retired Cost │ YTD    │
│   $2.4M      │    $1,245    │    $345K     │ $890K  │
├──────────────┴──────────────┴──────────────┴────────┤
│                                                      │
│  [Line Chart: Purchase Trend by Month]              │
│                                                      │
├──────────────────────────┬───────────────────────────┤
│                          │                           │
│ [Assets Near Retirement] │ [Cost by Department]      │
│    Table View            │    Bar Chart              │
└──────────────────────────┴───────────────────────────┘
```

### Additional Measures:

#### 8. Average Asset Cost
```dax
Avg Asset Cost = 
AVERAGEX(
    FILTER('IT_Assets_PowerBI', 'IT_Assets_PowerBI'[Cost] > 0),
    'IT_Assets_PowerBI'[Cost]
)
```

#### 9. Retired Asset Value
```dax
Retired Value = 
CALCULATE(
    SUM('IT_Assets_PowerBI'[Cost]),
    'IT_Assets_PowerBI'[Status] = "Retired"
)
```

#### 10. Assets Older Than 3 Years
```dax
Assets 3+ Years = 
VAR Today = TODAY()
VAR ThreeYearsAgo = DATE(YEAR(Today)-3, MONTH(Today), DAY(Today))
RETURN
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[PurchaseDate] <= ThreeYearsAgo
)
```

#### 11. YTD Purchases
```dax
YTD Purchases = 
CALCULATE(
    SUM('IT_Assets_PowerBI'[Cost]),
    DATESYTD('IT_Assets_PowerBI'[PurchaseDate])
)
```

#### 12. Asset Age in Years
```dax
Asset Age (Years) = 
VAR Today = TODAY()
RETURN
IF(
    NOT(ISBLANK('IT_Assets_PowerBI'[PurchaseDate])),
    DATEDIFF('IT_Assets_PowerBI'[PurchaseDate], Today, YEAR),
    BLANK()
)
```

### Visualizations:

1. **Cards** (Top):
   - Total Value
   - Avg Asset Cost
   - Retired Value
   - YTD Purchases

2. **Line Chart** - Purchase Trend:
   - Axis: PurchaseDate (by Month)
   - Values: Total Assets (count)
   - Tooltip: Total Value

3. **Table** - Assets Near Retirement (3+ years old):
   - Columns: AssetTag, Category, Brand, Model, PurchaseDate, Asset Age (Years)
   - Filter: Asset Age (Years) >= 3
   - Sort: Asset Age (Years) descending

4. **Clustered Bar Chart** - Cost by Department:
   - Axis: Department
   - Values: Total Value

---

## 🔍 TEMPLATE 3: Inventory Detail Report

### Visual Layout:
```
┌─────────────────────────────────────────────────────┐
│  Detailed Inventory Analysis                        │
├──────────────────────────────────────────────────────┤
│  [Slicer: Department] [Slicer: Status] [Slicer: Type]│
├──────────────────────────────────────────────────────┤
│                                                      │
│  [Detailed Table with all asset information]        │
│                                                      │
│                                                      │
├──────────────────────────┬───────────────────────────┤
│ [Matrix: Brand vs Status]│ [Asset Distribution Map]  │
└──────────────────────────┴───────────────────────────┘
```

### Visualizations:

1. **Slicers** (Top):
   - Department (dropdown)
   - Status (dropdown)
   - AssetType (list)

2. **Table** - Detailed Asset List:
   - Columns: AssetTag, Category, Brand, Model, SerialNumber, Status, Location, 
              Department, AssignedTo, PurchaseDate, Cost
   - Allow sorting and filtering
   - Conditional formatting on Status column

3. **Matrix** - Brand vs Status:
   - Rows: Brand
   - Columns: Status
   - Values: Count of Assets
   - Show totals

4. **Map** - Asset Distribution (if you have location coordinates):
   - Location: Location field
   - Size: Count of assets
   - Color: AssetType

---

## ⚠️ TEMPLATE 4: Maintenance & Alert Dashboard

### Visual Layout:
```
┌─────────────────────────────────────────────────────┐
│  Maintenance & Alerts                               │
├──────────────┬──────────────┬──────────────┬────────┤
│ In Maint.    │ Overdue      │ Upcoming     │ Alerts │
│     45       │     12       │     28       │   15   │
├──────────────┴──────────────┴──────────────┴────────┤
│                                                      │
│  [Table: Assets Currently in Maintenance]           │
│                                                      │
├──────────────────────────┬───────────────────────────┤
│ [Assets by Warranty]     │ [Maintenance by Dept]     │
│  Expired | Active        │   Bar Chart               │
└──────────────────────────┴───────────────────────────┘
```

### Additional Measures:

#### 13. Warranty Expired Count
```dax
Warranty Expired = 
VAR Today = TODAY()
RETURN
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    NOT(ISBLANK('IT_Assets_PowerBI'[WarrantyExpiry])),
    'IT_Assets_PowerBI'[WarrantyExpiry] < Today
)
```

#### 14. Warranty Expiring Soon (90 days)
```dax
Warranty Expiring Soon = 
VAR Today = TODAY()
VAR NinetyDaysFromNow = TODAY() + 90
RETURN
CALCULATE(
    COUNTROWS('IT_Assets_PowerBI'),
    'IT_Assets_PowerBI'[WarrantyExpiry] >= Today,
    'IT_Assets_PowerBI'[WarrantyExpiry] <= NinetyDaysFromNow
)
```

#### 15. Days Until Warranty Expires
```dax
Days to Warranty Expiry = 
VAR Today = TODAY()
RETURN
IF(
    NOT(ISBLANK('IT_Assets_PowerBI'[WarrantyExpiry])),
    DATEDIFF(Today, 'IT_Assets_PowerBI'[WarrantyExpiry], DAY),
    BLANK()
)
```

### Visualizations:

1. **Cards** (Top):
   - Maintenance Assets (measure)
   - Warranty Expired (measure)
   - Warranty Expiring Soon (measure)
   - Create "Alert Count" showing sum of issues

2. **Table** - Current Maintenance:
   - Filter: Status = "Maintenance"
   - Columns: AssetTag, Category, Brand, Model, AssignedTo, Department
   - Conditional formatting: Highlight rows

3. **Donut Chart** - Warranty Status:
   - Create calculated column for warranty status groups
   - Legend: Warranty Status (Expired, Active, Expiring Soon, No Warranty)
   - Values: Count

4. **Clustered Bar Chart** - Maintenance by Department:
   - Axis: Department
   - Values: Maintenance Assets (measure)

---

## 🎨 Color Schemes & Formatting

### Recommended Colors:
- **Green** (#10B981): Available, Active, Good status
- **Blue** (#3B82F6): In Use, Normal operation
- **Yellow** (#F59E0B): Maintenance, Warning
- **Orange** (#F97316): Expiring soon, Attention needed
- **Red** (#EF4444): Retired, Expired, Critical

### Status Color Coding (Apply to all templates):
1. Select Status field
2. Go to Format > Data colors > Advanced controls
3. Set rules:
   - Available = Green (#10B981)
   - In Use = Blue (#3B82F6)
   - Maintenance = Yellow (#F59E0B)
   - Retired = Red (#EF4444)

---

## 📱 Mobile Layout (Optional)

For each template, create a mobile view:
1. Switch to Mobile layout view
2. Rearrange visuals in vertical stack
3. Priority order:
   - KPI Cards at top
   - Main chart in middle
   - Detail table at bottom

---

## 🔄 Auto-Refresh Setup

### Option 1: Scheduled Refresh (Power BI Service)
1. Publish report to Power BI Service
2. Go to Dataset settings
3. Set refresh schedule:
   - Daily at 6:00 AM
   - Before work hours

### Option 2: DirectQuery (Real-time)
*Only if you have database backend*
1. Connect to SQL database
2. Use DirectQuery mode
3. Set refresh rate to 15 minutes

---

## 📋 Quick Setup Checklist

- [ ] Export data from Asset Management System
- [ ] Import into Power BI Desktop
- [ ] Create all measures (13 total)
- [ ] Build Template 1: Executive Dashboard
- [ ] Build Template 2: Lifecycle & Cost
- [ ] Build Template 3: Inventory Detail
- [ ] Build Template 4: Maintenance & Alerts
- [ ] Apply color scheme consistently
- [ ] Test all filters and slicers
- [ ] Create mobile layouts
- [ ] Publish to Power BI Service
- [ ] Setup scheduled refresh
- [ ] Share with stakeholders

---

## 💡 Pro Tips

1. **Use Bookmarks** for different views (All Assets, Available Only, Maintenance Focus)
2. **Add Drillthrough pages** for detailed asset information
3. **Create tooltips** showing additional info on hover
4. **Use buttons** for navigation between templates
5. **Add Last Refresh timestamp** on each page
6. **Create alerts** for critical metrics (e.g., if maintenance > 50)
7. **Use Q&A visual** for natural language queries
8. **Add trend indicators** (↑↓) for KPIs

---

## 🎯 Sample Questions Your Reports Will Answer

✅ How many assets are currently in use vs available?
✅ What's the total value of our IT assets?
✅ Which department has the most assets?
✅ Which assets are approaching end-of-life (3+ years)?
✅ What's our monthly asset purchase trend?
✅ How many assets have expired warranties?
✅ What's the distribution of assets by location?
✅ Which assets are currently in maintenance?
✅ What's the average cost per asset type?
✅ Which vendors supply the most equipment?

---

## 📞 Need Help?

**Common Issues:**
- **Data not loading?** Check file path and format
- **Measures not calculating?** Verify column names match exactly
- **Visuals look wrong?** Ensure data types are correct (dates as dates, numbers as numbers)
- **Slow performance?** Reduce data volume or use aggregations

**Next Steps:**
1. Start with Template 1 (simplest)
2. Get comfortable with basics
3. Add Templates 2-4 as needed
4. Customize for your specific needs

---

## 🚀 Ready to Build!

You now have everything needed to create professional IT Asset Management reports in Power BI. Start with the Executive Dashboard and expand from there!

**File to import:** `PowerBI_IT_Assets_YYYY-MM-DD.xlsx`
**Estimated setup time:** 2-3 hours for all templates
**Skill level required:** Beginner to Intermediate

Happy reporting! 📊✨
