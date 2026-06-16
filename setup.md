# S2 Moyenne Calculator - Setup & Installation Guide

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager
- Next.js 14+ project (or React 18+ project)

### Step 1: Install Dependencies

```bash
npm install xlsx
# or
yarn add xlsx
```

### Step 2: File Structure Setup

Create the following folder structure in your Next.js project:

```
project-root/
├── src/
│   ├── app/
│   │   ├── page.tsx          ← Replace with the provided page.tsx
│   │   ├── globals.css       ← Replace with the provided styles.css
│   │   └── layout.tsx        ← Your existing layout
│   └── data/
│       └── subjects.ts       ← Copy the provided subjects.ts here
└── package.json
```

### Step 3: Copy Files

1. **Copy subjects.ts to `src/data/subjects.ts`**
2. **Copy page.tsx to `app/page.tsx`**
3. **Copy styles.css content to `app/globals.css`** (merge with existing)

### Step 4: Update Imports (if needed)

In the page.tsx component, ensure the import path matches your structure:

```typescript
// This line in page.tsx:
import { exampleGrades, groupOrder, panniers, semesterInfo, subjects } from "@/data/subjects";

// Should point to your actual subjects.ts location
// If you placed it elsewhere, update the path accordingly
```

### Step 5: Run Your Project

```bash
npm run dev
# or
yarn dev
```

Visit `http://localhost:3000` to see your calculator running!

---

## Installation for Different Setups

### For Next.js 14+ App Router (Recommended)

1. Place `page.tsx` in `app/page.tsx`
2. Create `app/data/subjects.ts` or `src/data/subjects.ts`
3. Merge CSS into your global styles
4. Run `npm install xlsx`

### For Next.js with Custom Routing

If using a custom route (e.g., `/calculator`):

1. Create folder: `app/calculator/`
2. Place `page.tsx` in `app/calculator/page.tsx`
3. Update imports in the component if needed

### For Create React App

1. Create `src/data/subjects.ts`
2. Create `src/pages/Calculator.tsx` or adapt to your routing
3. Import styles in your main App.tsx
4. Ensure XLSX is installed: `npm install xlsx`

### For Vite + React

1. Follow similar structure to CRA
2. Ensure your main.tsx imports the global CSS
3. Handle CSS imports according to Vite's conventions

---

## CSS Integration

### Option 1: Direct Replacement
Replace your entire `globals.css` with the provided CSS file.

### Option 2: Merge
If you have existing global styles, add the provided CSS at the end:

```css
/* Your existing styles */
/* ... */

/* Then add all the provided CSS below */
@import "tailwindcss";
/* ... rest of the CSS */
```

### Option 3: Separate File
Create `app/calculator.css` and import it in your layout:

```typescript
// app/layout.tsx
import './calculator.css'
```

---

## Required Packages

### package.json dependencies

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "next": "^14.0.0",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "@tailwindcss/forms": "^0.5.4"
  }
}
```

Install with:
```bash
npm install xlsx
npm install -D tailwindcss @tailwindcss/forms
```

---

## Data Structure

The calculator uses this data structure for subjects:

```typescript
type Subject = {
  code: string;        // Unique code (e.g., "S2-BD")
  name: string;        // Full subject name
  group: string;       // Pannier category
  coef: number;        // Coefficient weight
  mode: "single" | "double";  // CA mode
};
```

All S2 subjects are predefined in `subjects.ts` and automatically load.

---

## Import/Export Formats

### JSON Export Format
```json
{
  "student": "Export Calculateur",
  "semester": "S2",
  "modules": [
    {
      "code": "S2-BD",
      "exam": 14.5,
      "continuous": [15.25, 16.0]
    },
    {
      "code": "S2-BI",
      "exam": 12.0,
      "continuous": [14.5]
    }
  ]
}
```

### CSV Export Format
```
pannier,module,coefficient,exam,continu_1,continu_2,moyenne_module
Business Intelligence,BigData,2,14.5,15.25,16.0,15.0
Business Intelligence,Business Intelligence,2,12,14.5,,13.0
```

---

## Storage & Persistence

### How It Works
- Data automatically saves to `localStorage` with key `moy-s2-grades`
- JSON stringified GradeMap stored in browser
- Persists across:
  - Page refreshes
  - Browser restarts
  - App redeployments

### Clearing Data Programmatically
```typescript
// In your component:
window.localStorage.removeItem('moy-s2-grades');
```

### Accessing Stored Data (for debugging)
```javascript
// In browser console:
const grades = JSON.parse(localStorage.getItem('moy-s2-grades'));
console.log(grades);
```

---

## Customization

### Changing Subject Data

Edit `src/data/subjects.ts` to modify:

```typescript
// Change pannier coefficients
export const panniers: Record<string, Pannier> = {
  "Business Intelligence": { name: "Business Intelligence", coef: 6 }, // Change 6 to desired value
  // ...
};

// Add/remove/modify subjects
export const subjects: Subject[] = [
  { 
    code: "S2-BD", 
    name: "BigData", 
    group: "Business Intelligence", 
    coef: 2, 
    mode: "double" 
  },
  // ...
];
```

### Changing Colors & Styling

Edit `styles.css` CSS variables:

```css
:root {
  --accent: #67d7ff;          /* Primary accent color */
  --positive: #62d69b;        /* Good grades color */
  --warning: #ffce73;         /* Warning color */
  --danger: #ff7c8a;          /* Danger color */
  --background: #07111f;      /* Background color */
  /* ... other variables */
}
```

### Customizing Grade Colors

In `page.tsx`, modify the `getGradeColor` function:

```typescript
const getGradeColor = (grade: number | null): string => {
  if (grade === null) return "text-gray-400";
  if (grade >= 18) return "text-green-500";    // Change thresholds
  if (grade >= 16) return "text-green-400";
  if (grade >= 14) return "text-blue-400";
  if (grade >= 12) return "text-yellow-400";
  if (grade >= 10) return "text-orange-400";
  return "text-red-400";
};
```

---

## Troubleshooting

### Build Errors

**"Cannot find module '@/data/subjects'"**
- Check path alias in `tsconfig.json` points to `src/`
- Verify subjects.ts exists in correct location
- Ensure imports use `@/data/subjects`

**"xlsx is not defined"**
- Run `npm install xlsx`
- Ensure dynamic import works: check browser console for errors
- May need to build/rebuild after installing

**CSS not applying**
- Clear browser cache
- Ensure CSS file is imported in layout or main component
- Check if Tailwind CSS is configured correctly

### Runtime Issues

**Local storage not working**
- Check if browser storage is enabled
- Private/Incognito mode may restrict storage
- Check browser console for errors

**Import failing silently**
- Verify file format (JSON must be valid JSON)
- XLSX must match the expected structure
- Check browser console for error messages

**Grades not saving**
- Verify localStorage is enabled
- Check browser storage quota isn't exceeded
- Try clearing cache and reloading

---

## Performance Optimization

### For Large Number of Subjects

The calculator is optimized for typical semester loads (10-20 subjects). For heavier loads:

1. **Memoization**: Already implemented with `useMemo`
2. **Virtualization**: Consider adding react-window if >50 subjects
3. **Lazy Loading**: Load CSS on-demand if needed

### Bundle Size

- XLSX library: ~400KB (gzipped ~130KB)
- Component code: ~15KB
- CSS: ~20KB
- **Total**: ~165KB gzipped

---

## Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome 90+ | ✅ Full | Recommended |
| Firefox 88+ | ✅ Full | Excellent |
| Safari 14+ | ✅ Full | Works well |
| Edge 90+ | ✅ Full | Chromium-based |
| IE 11 | ❌ No | Not supported |

---

## Environment Setup Examples

### .env.local (if needed)
```
NEXT_PUBLIC_APP_NAME=S2 Moyenne Calculator
NEXT_PUBLIC_VERSION=2.0
```

### tsconfig.json paths (ensure configured)
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## Deployment

### Vercel (Recommended for Next.js)
```bash
vercel deploy
```

### Netlify
1. Connect your GitHub repo
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Deploy!

### Docker
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Copy files to correct locations
3. ✅ Run `npm run dev`
4. ✅ Test the calculator
5. ✅ Customize colors/subjects if needed
6. ✅ Deploy to production

For questions or issues, review the README.md for detailed feature documentation.

---

**Setup Complete!** 🎉

Your S2 Moyenne Calculator is ready to use.