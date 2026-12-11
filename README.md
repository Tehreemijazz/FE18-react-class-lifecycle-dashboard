# FE18 - React Class Component Lifecycle Dashboard

A user dashboard built only with React class components to demonstrate lifecycle methods.

## Run the project

```bash
npm install
npm run dev
```

Open the link shown in the terminal (usually `http://localhost:5173`) and press **F12** to see the lifecycle logs in the Console.

## Features

- Fetches users from JSONPlaceholder in `componentDidMount()`
- Loading and error states, plus a "Simulate API error" button
- Refresh button to reload data
- Select a user to load their posts (`PostsPanel` updates when its props change)
- Browser tab title updates with the dashboard state
- Window resize listener added on mount and removed on unmount
- Error boundary with a "Trigger render error" button
- Console logs show the lifecycle execution order

## Components

| Component | Lifecycle methods used |
|---|---|
| `Dashboard` | `constructor`, `render`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount` |
| `UserCard` | `constructor`, `shouldComponentUpdate`, `render`, `componentDidMount` |
| `PostsPanel` | `getDerivedStateFromProps`, `getSnapshotBeforeUpdate`, `componentDidUpdate`, `componentWillUnmount` |
| `WindowSize` | `componentDidMount` (add listener), `componentWillUnmount` (remove listener) |
| `ErrorBoundary` | `getDerivedStateFromError`, `componentDidCatch` |

## Lifecycle phases

- **Mounting:** `constructor` → `getDerivedStateFromProps` → `render` → `componentDidMount`
- **Updating:** `getDerivedStateFromProps` → `shouldComponentUpdate` → `render` → `getSnapshotBeforeUpdate` → `componentDidUpdate`
- **Unmounting:** `componentWillUnmount`
- **Errors:** `getDerivedStateFromError` → `componentDidCatch`

## Deprecated methods (not used)

`componentWillMount`, `componentWillReceiveProps`, `componentWillUpdate`

## Lifecycle methods vs useEffect

| Class method | useEffect equivalent |
|---|---|
| `componentDidMount` | `useEffect(() => {...}, [])` |
| `componentDidUpdate` | `useEffect(() => {...}, [dependency])` |
| `componentWillUnmount` | cleanup function returned from `useEffect` |

## Tech

React, Vite, JSONPlaceholder API