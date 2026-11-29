# Scam Sleuth Prompt Studio

# SCAMLENS — Prompt Engineering & Cybersecurity Platform

Build a complete, functional and visually impressive web application called SCAMLENS.

Tagline: "Think Before You Click."

This is a college-level Prompt Engineering project that demonstrates practical applications of prompt engineering techniques through a cybersecurity awareness platform.

IMPORTANT: Build the actual working application, not just a landing page or static UI. Prioritize functionality and visual quality while keeping the implementation simple enough for a free-plan project.

## 1. DESIGN AND BRANDING

Create a premium futuristic cybersecurity interface.

Visual identity:
- Background: #080B10 (near-black).
- Primary accent: #B5FF58 (neon lime).
- Secondary accent: #9875FF (electric purple).
- Text: white and muted grey.
- Warning: amber.
- Critical risk: red.

Design style:
- Modern cybersecurity SaaS dashboard.
- Premium dark interface.
- Bold typography.
- Subtle neon glow.
- Glass-effect cards used sparingly.
- Smooth hover effects and transitions.
- Beautiful charts and progress indicators.
- Professional Lucide icons.
- Generous spacing and clean layouts.

Avoid generic website templates and excessive animations.

The website must be responsive and look excellent on desktop.

## 2. TECHNOLOGY

Use:
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Browser localStorage

Do not require paid APIs, Supabase, Firebase, authentication or a backend.

All main features must work locally in the browser.

## 3. NAVIGATION

Create a responsive sidebar containing:

1. Dashboard
2. Scam Analyzer
3. Prompt Engineering Lab
4. Prompt Optimizer
5. Prompt Evaluator
6. Learning Hub
7. Scan History

Use proper navigation between sections.

## 4. DASHBOARD

Create a visually striking home dashboard.

Include:
- Heading: "Your Digital Safety Starts Here."
- SCAMLENS logo and tagline.
- Large Scam Analyzer action.
- Feature cards for all tools.
- Total scans.
- High-risk scans.
- Prompts generated.
- Recent activity.
- Daily cybersecurity tip.

All statistics must be calculated dynamically using saved data. Do not use fake hardcoded statistics.

## 5. SCAM ANALYZER

Create a working scam-risk analysis tool.

Inputs:
- Large text area for suspicious message.
- Optional sender field.
- Optional URL field.
- Analyze button.
- Clear button.
- Sample message buttons.

Implement a JavaScript rule-based analysis engine.

Check for:
- Urgent or threatening language.
- OTP, PIN and password requests.
- Fake KYC warnings.
- Account suspension claims.
- Lottery and prize scams.
- Suspicious payment requests.
- Unknown links.
- Shortened URLs.
- Requests for financial or personal information.
- Impersonation of banks or government services.

Show:
- Risk score from 0 to 100.
- Low, Medium, High or Critical classification.
- Detected warning indicators.
- Explanations for detected indicators.
- Recommended safety actions.

Provide sample messages:
- Fake bank KYC warning.
- Lottery prize notification.
- Suspicious job offer.
- Fake parcel delivery payment.
- Normal appointment reminder.

The samples must be fictional.

Important:
- Never ask for actual passwords, PINs or OTPs.
- Never automatically open suspicious links.
- Do not send user content to external services.
- Clearly explain that this is an educational risk-screening tool, not a guaranteed fraud detector.

## 6. PROMPT ENGINEERING LAB

This is a core academic feature.

Build an interactive playground demonstrating:

A. Zero-shot prompting:
Generate a task prompt without examples.

B. Few-shot prompting:
Allow users to enter two examples and generate a prompt using them.

C. Role-based prompting:
Allow role selection such as Cybersecurity Analyst, Teacher, Researcher or Content Writer.

D. Context-based prompting:
Collect background, audience and task information to create a contextual prompt.

E. Structured output prompting:
Allow JSON, bullet points, table or numbered-list output formats.

Each technique must produce a genuinely different prompt structure based on user inputs.

Display:
- Generated prompt.
- Technique name.
- Short explanation.
- Copy button.
- Clear button.
- Character count.

Include a simple Before vs After example.

## 7. PROMPT OPTIMIZER

Create an interactive prompt improvement tool.

Inputs:
- Original prompt.
- Intended task.
- Audience.
- Additional context.
- Desired output format.

Generate an improved prompt using these components:

1. Role
2. Task
3. Context
4. Constraints
5. Output format
6. Quality requirements

Display a side-by-side comparison of the original and improved prompt.

Show what improved:
- Clarity.
- Context.
- Specificity.
- Constraints.
- Output structure.

Allow editing, copying and saving.

Use actual JavaScript prompt-generation logic. Do not pretend that an external AI model is running.

## 8. PROMPT EVALUATOR

Create a prompt evaluation tool.

Users enter a prompt and receive a score out of 100.

Scoring:
- Clarity: 25 points.
- Context: 20 points.
- Specificity: 20 points.
- Constraints: 15 points.
- Output format: 10 points.
- Role definition: 10 points.

Display:
- Overall score.
- Individual category scores.
- Progress bars.
- Strengths.
- Missing elements.
- Suggestions for improvement.

Calculate scores from actual input using transparent JavaScript heuristic rules.

Label it as an educational evaluation, not an official AI model score.

## 9. LEARNING HUB

Create a visually appealing educational section.

Include interactive lessons on:

- Introduction to Prompt Engineering.
- Zero-shot prompting.
- One-shot and few-shot prompting.
- Role prompting.
- Context prompting.
- Chain-of-thought prompting concepts.
- Structured output prompting.
- Prompt optimization.
- Prompt evaluation.
- Common prompting mistakes.

Each lesson should contain:
- Simple explanation.
- Weak prompt example.
- Improved prompt example.
- Real-world application.

Add a short multiple-choice quiz with score calculation and feedback.

## 10. SCAN HISTORY

Save actual analyzer results using localStorage.

Display:
- Previous scans.
- Date and time.
- Risk score.
- Risk category.
- Search and filter.
- View details.
- Delete individual records.
- Clear all history.

Do not store sensitive credentials or actual OTPs.

## 11. FUNCTIONALITY REQUIREMENTS

Every visible button must work.

Implement:
- Working navigation.
- Functional forms.
- Input validation.
- Copy-to-clipboard.
- Clear and reset buttons.
- Dynamic dashboard statistics.
- localStorage persistence.
- Responsive sidebar.
- Toast notifications.
- Empty states.
- Error handling.

Avoid decorative or fake buttons.

## 12. FINAL QUALITY

Keep the code clean and components reusable.

Test:
- All navigation.
- Scam Analyzer with different samples.
- All prompt techniques.
- Prompt Optimizer.
- Prompt Evaluator.
- Quiz scoring.
- History persistence after refresh.
- Copy buttons.
- Mobile responsiveness.

Fix errors and ensure the production build works.

## FINAL INSTRUCTION

Build SCAMLENS as a complete, professional and presentation-ready web application.

The most important priorities are:

1. Striking cybersecurity design.
2. Working Scam Analyzer.
3. Practical demonstration of Prompt Engineering concepts.
4. Functional Prompt Optimizer and Evaluator.
5. Reliable browser-based data storage.

Do not overcomplicate the architecture. Make every core feature functional and easy to demonstrate to a college professor.

Start building the complete application now.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://scam-sleuth-prompt-studio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0065a782-cddf-4c2f-abf9-ba7173d29a95).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
