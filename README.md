# StudentSpace — Student Evaluation Dashboard

An Arabic, right-to-left dashboard for tracking and evaluating students: enter each student's scores, attendance and bonus points, and the app calculates the grade, keeps the class averages and shows the distribution at a glance.

**Live demo:** https://student-evaluation-system-lyart.vercel.app

## What it does
- **Dashboard:** four KPI cards (total students, average score, highest score, total absence days), a donut chart of the grade distribution with a legend and per-grade counts, and a top-three list sorted by final score
- **Add / edit student:** one form for name, student ID, group, join date, attendance percentage, absence days, task / quiz / project / final-project scores (score and total), bonus, minus and extra-bonus points, and the final course score out of 100
- **Validation before saving:** every score/total pair must be complete and logical, attendance and the final score must sit between 0 and 100, absence cannot be negative, the join date is required, and a student ID cannot be used twice. Mistakes surface as Arabic toast messages.
- **Students table:** ten columns, live search by name, ID or group, filter by group, filter by grade, sort by newest / highest / lowest, a result count and an empty state
- **Row actions:** view opens a details modal with all sixteen fields and a print button, edit loads the student back into the form, delete asks for confirmation. A delete-all button clears the list.
- **CSV export:** the full list with Arabic headers and a UTF-8 BOM so Excel opens it correctly
- **Dark / light theme** and a sidebar that collapses on narrow screens; both the theme and the data are remembered in `localStorage`

## Grading scale
| Final score | Grade |
| --- | --- |
| 90 and above | ممتاز |
| 80 - 89 | جيد جدًا |
| 70 - 79 | جيد |
| 60 - 69 | مقبول |
| below 60 | يحتاج إلى تحسين |

## Tech stack
- HTML5, Arabic RTL layout
- CSS3: custom properties, grid and flexbox, a `conic-gradient` donut chart, a dark theme
- Vanilla JavaScript: state and rendering, `localStorage` persistence, `Intl.DateTimeFormat` for the Arabic date, CSV generation with a Blob
- No framework, no dependencies, no build step

## How the data works
Everything lives in the browser's `localStorage` under `studentSpaceStudentsV2`, so the list belongs to the device and browser it was entered on. There is no backend, no account and no sync between devices.

## Run it locally
```bash
git clone https://github.com/basmala-samir-dev/Student-Evaluation-System.git
```
Then open `index.html` in your browser.

## Project structure
```
Student Evaluation System/
├── index.html
├── css/
│   └── style.css
└── js/
    └── script.js
```

## Known limits / next steps
- The data is per device; a backend or a shared store is the natural next step
- No login or roles: every visitor works on their own local copy
- The CSV export is one-way, there is no import
