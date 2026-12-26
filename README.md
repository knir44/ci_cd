# ci_cd: תרגול CI/CD עם GitHub Actions

אתר סטטי קטן לחלוקת חשבון עם טיפ. בלי שרת, בלי DB ובלי חבילות npm.
המטרה היא לראות איפה ה-pipeline נכשל ולמה.

## הרצה מקומית

דרוש Node 20 ומעלה. אין צורך ב-`npm install`.

```bash
cp .env.example .env   # פעם אחת
npm run ci             # lint + test + build
npm start              # http://localhost:3000 (מציג את dist/)
```

## מבנה

| נתיב | תפקיד |
|---|---|
| `src/` | האתר: `calc.js` לוגיקה, `app.js` חיבור לדף |
| `test/` | בדיקות (`node:test`) |
| `scripts/lint.js` | בדיקת תחביר, ואיסור `console.log` / `debugger` ב-`src/` |
| `scripts/build.js` | יוצר את `dist/` ומזריק את המשתנים |
| `scripts/smoke.js` | בודק את האתר החי אחרי פריסה |
| `scripts/publish.sh` | מפרסם את `dist/` לענף `gh-pages` |
| `scripts/logger.js` | כותב למסך ול-`logs/pipeline.log` |
| `.github/workflows/` | `ci.yml`, `cd.yml` |

## ה-Pipeline

רץ **רק** כש-`develop` או `main` משתנים (merge או push ישיר), או ידנית מלשונית Actions.
push לענף `feature/...` ו-pull request לא מפעילים כלום.

`CI (lint → test → build) → build → deploy → smoke test`

| ענף | סביבה | כתובת |
|---|---|---|
| `main` | production | `https://<user>.github.io/<repo>/` |
| `develop` | staging | `https://<user>.github.io/<repo>/dev/` |

כל שלב תלוי בקודם: אם אחד נכשל, הבאים אחריו לא רצים.
`cd.yml` הוא ה-workflow הראשי, והוא קורא ל-`ci.yml`. הפריסה נעשית ב-`scripts/publish.sh`, שדוחף לענף `gh-pages`.

## הגדרה חד-פעמית ב-GitHub

1. **Settings → Secrets and variables → Actions → לשונית Variables → New repository variable:**

   | שם | ערך לדוגמה |
   |---|---|
   | `APP_TITLE` | `מחשבון טיפים` |
   | `CURRENCY` | `₪` |

2. לעשות push ל-`develop` ולחכות ששלב deploy יצליח. הוא יוצר את הענף `gh-pages`.
3. **Settings → Pages → Source:** `Deploy from a branch`, ענף `gh-pages`, תיקייה `/ (root)`.
   בחשבון חינמי Pages עובד רק בריפו ציבורי.
4. אם ה-smoke test הראשון נכשל כי Pages עוד לא היה מוגדר: **Re-run failed jobs**.

הכתובת הראשית תחזיר 404 עד ה-merge הראשון ל-`main`.

## משתני סביבה

| מקום | מאיפה הערכים |
|---|---|
| מקומי | קובץ `.env` (ב-`.gitignore`, לא נכנס ל-git) |
| CI | ערכי דמה בתוך `ci.yml` |
| CD | Repository variables ב-GitHub |

הערכים מוטמעים בדף הציבורי, ולכן **לא שמים כאן סודות**.

## לוגים

כל סקריפט כותב ל-`logs/pipeline.log` בפורמט:

```
זמן | רמה | שלב | הודעה
```

ב-GitHub: פותחים את הריצה ובתחתית תחת **Artifacts** מורידים את `logs-ci`, `logs-build` או `logs-smoke`.
הם נשמרים גם כשהשלב נכשל. שגיאות של `npm test` ושל ה-deploy עצמו מופיעות רק בלוג של GitHub.

## תרגילים: לשבור בכוונה

עובדים בענף `feature/...` וממזגים ל-`develop`. שום דבר לא ייבדק לפני ה-merge.
אחרי כל תרגיל מתקנים (או `git revert`) ורואים שחוזר לירוק.

### CI

| # | מה לשבור | איפה ייכשל |
|---|---|---|
| 1 | להוסיף `console.log('x')` ב-`src/app.js` | Lint |
| 2 | למחוק סוגר ב-`src/calc.js` | Lint |
| 3 | להחליף `Math.ceil` ב-`Math.floor` ב-`src/calc.js` | Test |
| 4 | להוסיף `{{OOPS}}` ב-`src/index.html` | Build |

### CD

| # | מה לשבור | איפה ייכשל | מה קורה לאתר |
|---|---|---|---|
| 5 | למחוק את המשתנה `APP_TITLE` ב-GitHub ולהריץ CD ידנית | build (ה-CI ירוק) | נשארת הגרסה הקודמת |
| 6 | לשנות את `contents: write` ל-`contents: read` ב-`cd.yml` | deploy | נשארת הגרסה הקודמת |
| 7 | להחליף את `bill-form` ל-`tip-form` ב-`index.html` וגם ב-`app.js` | smoke test (CI, build ו-deploy ירוקים) | **הגרסה השבורה כבר באוויר** |

תרגיל 7 הוא החשוב: smoke test מגלה תקלה אחרי הפריסה, ולא מונע אותה. התיקון הוא `git revert` ו-push.

## תהליך עבודה

1. `git switch -c feature/my-change develop`
2. commit. לפני ה-merge מריצים מקומית `npm run ci`
3. merge ל-`develop` ו-push, ואז נפרס ל-`/dev/`
4. כשהכל תקין שם: merge מ-`develop` ל-`main` ו-push, ואז נפרס לאתר הראשי
