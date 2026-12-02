# Task 6 — GitHub Profile Finder

Internship project submission by **Manan Khunt (24CE057)**.

## Current version

Added animated profile feedback, reduced-motion handling, request cancellation and stale-response protection, safe profile URL handling, and guarded browser storage.

## Attribution

Based on the [original reference implementation by Poojan / PoojanDave09](https://github.com/PoojanDave09/synent-task6-githubfinder-poojan). Original commit history and credit are preserved. This version extends the reference implementation with coding assistance.

## Run locally

Clone this repository, then run `python -m http.server 8000` in its folder and open `http://localhost:8000`. No build step is required.

---

# GitHub Profile Finder

A modern GitHub Profile Finder application built using HTML, CSS, and Vanilla JavaScript.

This application allows users to search for GitHub profiles and view detailed account information using the GitHub REST API.

---

## Features

### Core Features

- Search GitHub users
- Fetch real-time GitHub data
- Display profile details
- Responsive UI
- Dynamic rendering

### Profile Information

- Profile Picture
- Full Name
- Username
- Bio
- Followers Count
- Following Count
- Public Repositories
- Location
- Join Date
- GitHub Profile Link

### Advanced Features

- Loading Spinner
- Loading Messages
- Search History (Last 5 Searches)
- Clear History
- Enter Key Support
- Copy Profile URL
- Current Date & Time
- Auto Focus Search Field
- Smooth Animations
- Error Handling

### Error Handling

- Empty Username
- User Not Found
- API Failure
- Network Errors

---

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- GitHub REST API
- Local Storage

---

## Folder Structure

```text
GitHub-Profile-Finder/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## Installation Steps

### Clone Repository

```bash
git clone https://github.com/riskeyccnt-ai/githubfinder_intern.git
```

### Open Project

Simply open:

```text
index.html
```

in your browser.

---

## GitHub API Used

```text
https://api.github.com/users/{username}
```

Example:

```text
https://api.github.com/users/octocat
```

---



## Future Improvements

- Dark/Light Theme Toggle
- Repository Listing
- Repository Search
- GitHub Contribution Graph
- Export Profile as PDF
- User Comparison Tool
- Favorite Profiles System

---

## Learning Outcomes

This project demonstrates:

- Fetch API
- Async/Await
- API Integration
- DOM Manipulation
- Local Storage
- Error Handling
- Responsive Design
- Modern UI Development

---

## Author

**Poojan**

Web Development Internship Project

Built with HTML, CSS and JavaScript.
