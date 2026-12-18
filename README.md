# Agile Retrospective Gamification

An AI-assisted web application designed by a Product Owner to support team engagement, collaboration and organisational learning through gamification.

## Background

Anahi Candia designed and facilitated a Christmas-themed team activity during a Sprint Retrospective with six software developers. Participants formed three pairs and competed in a web-based quiz about their organisation. A separate offline challenge involved building a small house, with teams responsible for the floor, walls and roof.

The public demonstration uses three original robot characters: **Innovation**, **Collaboration** and **Excellence**. The physical construction challenge is not part of the web application.

## Features

- Three teams of two participants.
- Fifteen multiple-choice questions with explanations and links to public sources.
- Three robot racers, each with its own animation.
- Five rounds, progress tracking, question timer and victory celebration.
- Undo, restart and local session persistence.
- Responsive, Christmas-themed interface in Spanish.

## Try it locally

1. Download or clone the repository.
2. Open `index.html` in a modern web browser, or serve the folder with a local static web server.
3. Choose the robots, enter participant names or aliases, and start the race.
4. Answer questions as each team takes its turn. The first team to reach five correct answers wins; if no team reaches five, the highest score after all five rounds wins (ties are supported).

No account, backend, installation or API key is required. Participant inputs and game progress are stored in the current browser using local storage. Use aliases for a public demonstration.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- WebP assets
- ChatGPT (AI-assisted development and original robot illustrations)

## Agile facilitation

The race is an engagement and organisational learning activity that can complement a retrospective. It does not replace the team's inspection of the sprint or agreement on actionable improvements.

## Customisation

- Edit `questions.js` to adapt the quiz to a different organisation.
- Edit the robot configuration at the top of `race.js` to customise names, colours and images.
- Modify `style.css` and `christmas.css` to adapt the visual theme.

## Attribution and publication

This is a portfolio demonstration, not an official application of any company mentioned in the quiz. Company names appear for informational purposes. The quiz retains the original public-source links; verify their accuracy and continued availability before reuse. Robot artwork was generated for this adaptation with AI assistance and is not intended to represent any existing franchise.

## Author

**Anahi Candia** — Product Owner | Product Management | Agile | AI & Digital Innovation

The project concept, requirements and team facilitation were defined by the Product Owner. ChatGPT assisted with the implementation and public demonstration adaptation.
