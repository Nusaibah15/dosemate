# DoseMate

A personal medication adherence tracker. Add a drug, set the time of each dose, get reminded, mark each dose as taken, missed or snoozed, and see your adherence percentage for every drug.

**Live app:** https://dosemate-two.vercel.app/

Built for the Hello World Bootcamp Capstone Showcase 2026.

## The problem

Many people stop taking a drug as soon as they feel better, for example after two days of malaria treatment. Nobody tracks it. DoseMate helps you see whether you are really finishing your course.

## Features

- [x] Add a medication: name, dosage, times per day, duration
- [x] Choose the time of each dose, to match the prescription (for example 8pm, then 2am)
- [x] Each dose has a window. It stays open until the next dose is due, so a missed dose cannot be taken on top of the next one
- [x] Today's schedule with Taken / Missed / Snooze for every dose
- [x] Snooze for 5, 10, 15, 30 or 60 minutes, chosen by the user
- [x] Doses that pass their window with no Taken are marked Missed automatically
- [x] A separate box for each drug on Today and History
- [x] History per drug, with an adherence percentage per drug and overall
- [x] Reminders at dose time and when a snooze ends (in-app banner and browser notification)
- [x] Medications and dose logs saved to Firebase

## How adherence is calculated

Adherence % = doses taken ÷ doses due so far × 100

The overall percentage counts every dose from every drug. It is not an average of the per-drug percentages. A dose that is due but not yet taken counts as pending in the total.

## Tech stack

React, Vite, Tailwind CSS v3, Firebase (Cloud Firestore and Anonymous Authentication), deployed on Vercel.

## Getting started

1. Clone the repo and install packages:

```bash
git clone https://github.com/favoritewilliam0-ship-it/dosemate.git
cd dosemate
npm install
```

2. Create a Firebase project. Turn on Cloud Firestore and Anonymous sign-in. Then add a `.env` file in the project root, next to `package.json`, with your own project values:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

The `.env` file is listed in `.gitignore`, so it is never uploaded to GitHub.

3. Start the app:

```bash
npm run dev
```

## Data

The app uses two Cloud Firestore collections:

- `drugs`: name, dosage, times per day, dose times, duration, start date
- `doseLogs`: one record for each dose action, with the drug, the scheduled time, the date and the status (taken, missed or snoozed)

Every record belongs to the signed-in user, and the app only reads that user's records.

## Known limits

- Reminders only work while the app is open in the browser
- Sign-in is anonymous, so the list belongs to one browser. Clearing browser data or using another device starts an empty list
- The Firestore security rules are set up for a student demo and must be tightened before real patients use the app

## Future work

- Share link so a caregiver can follow a patient's progress (view only)
- Amount per dose (tablets or ml) and special instructions for each drug
- Mark who each drug is for
- Sign in with email so the list follows you across devices
- Reminders that work when the app is closed

## Team

- Ibrahim Nusaibah Oyindamola: Firebase, dose schedule and adherence logic, History page, reminders
- Adumeta Favour Ufuoma: project setup, main screens (Add Drug and Today's Schedule), deployment

## Status

Working version live at https://dosemate-two.vercel.app/
