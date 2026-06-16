# GLSI S2 Moyenne Calculator - Enhanced Version

![S2Calc](./S2Calc.png)

A powerful, modern semester 2 grade calculator with import/export capabilities, local persistence, and beautiful UI.

## 🚀 Features

- **📊 Real-time Grade Calculation**: Weighted average calculation based on exam and continuous assessments
- **💾 Local Persistence**: Automatically saves your data to browser storage
- **📤 Multiple Export Formats**: JSON and CSV export for sharing and backup
- **📥 Smart Imports**: 
  - Import from JSON exports
  - Import directly from XLSX files (class285.xlsx format)
  - Automatic grade detection and mapping
- **🎨 Enhanced UI**:
  - Color-coded grades (green for excellent, yellow for good, orange for passing)
  - Real-time statistics and progress tracking
  - Responsive mobile-first design
  - Smooth animations and transitions
  - Grade color indicators based on performance
- **📱 Mobile Friendly**: Fully responsive on all device sizes
- **⚡ Fast Performance**: Instant calculations and updates
- **🔄 Reset Functionality**: Clear all grades and start fresh

## 📋 Grading System

### Single CA (Continuous Assessment)
```
Final Grade = Exam (60%) + Continuous (40%)
```

### Double CA (Two Continuous Assessments)
```
Final Grade = Exam (60%) + CA1 (20%) + CA2 (20%)
```

## 🗂️ S2 Subjects Structure

### Business Intelligence (Coefficient: 6)
- BigData (2.0)
- Business Intelligence (2.0)
- Intelligence artificielle et introduction au machine learning (1.0)
- Recherche opérationnelle (1.0)

### Services Web & Frameworks JS (Coefficient: 4)
- Angular (2.0)
- Node JS (1.0)
- Services Web (1.0)

### Développement logiciel (Coefficient: 4)
- Développement mobile (2.0)
- Programmation II : Développement .NET (2.0)

### Projet (Coefficient: 3)
- Droit d'entreprise (1.0)
- Projet de développement (2.0)

### Langues, Communication et Culture d'Entreprise-2 (Coefficient: 3)
- English communication-4 (1.0)
- Technique de communication-4 (1.0)

## 🔧 Installation

### Option 1: Direct Integration (Next.js)

1. **Copy the data file**:
   ```bash
   cp subjects.ts src/data/subjects.ts
   ```

2. **Copy the component**:
   ```bash
   cp page.tsx app/page.tsx
   ```

3. **Copy the styles**:
   ```bash
   cp styles.css app/globals.css
   ```

4. **Install XLSX dependency** (if not already installed):
   ```bash
   npm install xlsx
   ```

### Option 2: React Standalone

If you're using a regular React app instead of Next.js:

1. Create the data file in your `src/data/` folder
2. Adapt the component to your routing structure
3. Import the CSS globally in your main component

## 💡 Usage Guide

### Entering Grades

1. Click on any subject card to see its input fields
2. Enter grades for:
   - **Exam**: Exam score (0-20)
   - **Continuous 1**: First continuous assessment (0-20)
   - **Continuous 2**: Second continuous assessment (only for Double CA)
3. Toggle between Single CA and Double CA modes as needed
4. Grades update automatically

### Viewing Results

- **Semester Average**: Overall weighted average at the top
- **Progress Bar**: Shows completion percentage
- **Pannier Averages**: Average for each subject group
- **Top 3 Modules**: Best-performing subjects
- **Color Coding**:
  - 🟢 Green (≥16): Excellent
  - 🔵 Blue (14-15.99): Very Good
  - 🟡 Yellow (12-13.99): Good
  - 🟠 Orange (10-11.99): Acceptable
  - 🔴 Red (<10): Needs Improvement

### Filtering by Pannier

Click the buttons at the top to:
- **All**: View all subjects
- **Individual Pannier**: Filter to show only subjects in that category

### Exporting Data

#### JSON Export
1. Click **Export JSON**
2. Share the file or keep as backup
3. Import later using the import button

**JSON Format**:
```json
{
  "student": "Export Calculateur",
  "semester": "S2",
  "modules": [
    {
      "code": "S2-BD",
      "exam": 14.5,
      "continuous": [15.25]
    }
  ]
}
```

#### CSV Export
1. Click **Export CSV**
2. Open in Excel, Google Sheets, or your preferred spreadsheet app
3. Perfect for detailed analysis

### Importing Data

#### From JSON
1. Click **Import (JSON/XLSX)**
2. Select a `.json` file from a previous export
3. Grades automatically populate and override current entries

#### From XLSX (class285.xlsx)
1. Click **Import (JSON/XLSX)**
2. Select your `class285.xlsx` file
3. The system automatically:
   - Scans for subjects by name
   - Detects grade columns
   - Maps grades to appropriate fields
   - Updates your calculator

### Resetting Grades

1. Click **Reset All**
2. All grades are cleared
3. Local storage is wiped clean
4. Start fresh from zero

## 🎯 Features in Detail

### Real-time Calculation
All calculations update instantly as you type. No need to press any buttons.

### Local Storage
Your grades are automatically saved to your browser. They persist even after:
- Closing the browser
- Refreshing the page
- Rebooting your computer

**Note**: If you clear your browser cache/cookies, saved data will be lost.

### Smart Group Filtering
Quickly view subjects by category:
- Helps focus on specific areas
- Easier to review pannier performance
- Useful for structured study sessions

### Progress Tracking
- See exactly how many subjects you've graded
- Progress bar shows completion percentage
- Motivating visual feedback

## ⚙️ Technical Details

### Tech Stack
- **Framework**: Next.js 14+ with React
- **Styling**: Tailwind CSS + Custom CSS
- **Data Format**: JSON for persistence
- **File Import**: XLSX via SheetJS library

### Browser Support
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Data Privacy
- All calculations happen in your browser
- No data is sent to any server
- Stored only in your browser's local storage
- Safe to use offline

## 🐛 Troubleshooting

### Grades not saving?
- Check if browser storage is enabled
- Try clearing cache and reloading
- Some private/incognito modes don't allow storage

### XLSX import not working?
- Ensure your file uses the class285.xlsx structure
- Subject names must match (case-insensitive)
- Grade columns should contain numeric values

### Calculator showing "—" for some grades?
- This means not all required grades are entered for that subject
- Double CA needs 2 continuous assessments to be complete
- Single CA needs at least 1 continuous assessment

### Lost data?
- Check browser storage settings
- If cleared, you can reimport from JSON backup
- Keep regular JSON exports as backup

## 📝 Tips & Tricks

1. **Backup Regularly**: Export to JSON weekly
2. **Use Filters**: Focus on one pannier at a time for detailed review
3. **Set Targets**: Track which subjects need improvement
4. **Share Results**: Export and share JSON with study groups
5. **Mobile Use**: Keep the site bookmarked for quick access on phone

## 🔄 Comparison with S1 Calculator

| Feature | S1 | S2 |
|---------|----|----|
| Subjects | 14 | 13 |
| Import JSON | ✅ | ✅ |
| Import XLSX | ❌ | ✅ |
| Color Coding | Limited | Enhanced |
| Mobile Optimized | Good | Better |
| Quick Stats | 4 items | 5 items |
| Pannier System | ✅ | ✅ |

## 📊 Calculator Logic Examples

### Example 1: Double CA Subject
```
S2-BD: BigData (Coefficient: 2)
- Exam: 14.5
- CA1: 16.0
- CA2: 15.5

Calculation:
= 14.5 × 0.6 + (16.0 × 0.2 + 15.5 × 0.2)
= 8.7 + (3.2 + 3.1)
= 8.7 + 6.3
= 15.0
```

### Example 2: Single CA Subject
```
S2-BI: Business Intelligence (Coefficient: 2)
- Exam: 12.0
- Continuous: 14.5

Calculation:
= 12.0 × 0.6 + 14.5 × 0.4
= 7.2 + 5.8
= 13.0
```

### Example 3: Semester Average
```
Semester weighted average:
= (Sum of all module grades × their coefficients) / Total coefficients
= (15.0×2 + 13.0×2 + ... + other grades) / 20
```

## 🚀 Future Enhancements

Potential features for future versions:
- Grade target projections
- Study recommendation system
- GPA converter
- Historical tracking across semesters
- Dark/Light theme toggle
- Multi-language support
- Print optimization
- Mobile app version

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Verify XLSX file format matches class285.xlsx
3. Ensure all required fields are populated
4. Clear cache and try again

## 📄 License

This calculator is designed for GLSI students at TEKUP. Feel free to modify and share with classmates.

---

**Last Updated**: June 2026
**Version**: 2.0 (Enhanced Edition)
**Author**: Developed for GLSI Semester 2