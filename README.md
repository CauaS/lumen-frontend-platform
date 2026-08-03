Implement skeleton loaders for the Dashboard and Quiz screens to improve perceived performance while waiting for data rendering.

Create an 'Achievements' component that displays unlocked badges for users, stored in the Redux state, and trigger animations when a new achievement is unlocked.

Create a 'StreakTracker' component to be placed on the Dashboard that shows the current daily study streak, including a graphical representation of streak history.

Add a text area within the 'LessonView' component to allow users to take personal notes for each lesson, and save these notes in local storage.

--
Create a new selector in src/store/selectors/playerSelectors.ts that calculates the percentage towards the next level by combining the current player XP from the player stats and the level-up threshold logic, so it can be reused in the Dashboard and Profile pages.

--
Implement a global loading state in the root reducer that can be triggered when fetching new quiz content or dashboard data, and display a consistent loading spinner overlay across the application components.

Configure redux-persist to save the application state (specifically trails, achievements, and playerStats) to localStorage so that the user's progress is maintained across page refreshes