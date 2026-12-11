import React, { Component } from "react";
import "./App.css";

const USERS_URL = "https://jsonplaceholder.typicode.com/users";
const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";
const BROKEN_URL = "https://jsonplaceholder.typicode.com/this-does-not-exist";

/* ==========================================================================
   1. ErrorBoundary  (Error handling lifecycle)
   Catches errors thrown by any component inside it.
   ========================================================================== */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  // Runs when a child component throws during render.
  // The returned object updates the state so we can show a fallback UI.
  static getDerivedStateFromError(error) {
    console.log("[ErrorBoundary] getDerivedStateFromError");
    return { hasError: true, errorMessage: error.message };
  }

  // Runs after the error is caught. Good place to log the error.
  componentDidCatch(error, info) {
    console.log("[ErrorBoundary] componentDidCatch:", error.message);
    console.log("Component stack:", info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-box">
          <h2>Something went wrong</h2>
          <p>{this.state.errorMessage}</p>
          <button onClick={this.handleReset}>Try again</button>
        </div>
      );
    }

    return this.props.children;
  }
}

/* ==========================================================================
   2. WindowSize  (Event listener: add on mount, remove on unmount)
   ========================================================================== */
class WindowSize extends Component {
  constructor(props) {
    super(props);
    console.log("[WindowSize] constructor");
    this.state = { width: window.innerWidth };
  }

  // Requirement 9: add the event listener AFTER the component is mounted
  componentDidMount() {
    console.log("[WindowSize] componentDidMount -> resize listener ADDED");
    window.addEventListener("resize", this.handleResize);
  }

  // Requirement 10: remove the event listener to avoid memory leaks
  componentWillUnmount() {
    console.log("[WindowSize] componentWillUnmount -> resize listener REMOVED");
    window.removeEventListener("resize", this.handleResize);
  }

  // Arrow function so "this" always refers to the component
  handleResize = () => {
    this.setState({ width: window.innerWidth });
  };

  render() {
    console.log("[WindowSize] render");
    return (
      <p className="window-size">Window width: <strong>{this.state.width}px</strong></p>
    );
  }
}

/* ==========================================================================
   3. UserCard  (shouldComponentUpdate)
   Only re-renders when its own user data or selected status changes.
   ========================================================================== */
class UserCard extends Component {
  constructor(props) {
    super(props);
    console.log(`[UserCard ${props.user.id}] constructor`);
  }

  componentDidMount() {
    console.log(`[UserCard ${this.props.user.id}] componentDidMount`);
  }

  // Requirement 7: return false to SKIP a re-render
  shouldComponentUpdate(nextProps) {
    const userChanged = nextProps.user !== this.props.user;
    const selectionChanged = nextProps.isSelected !== this.props.isSelected;
    const shouldUpdate = userChanged || selectionChanged;

    console.log(
      `[UserCard ${this.props.user.id}] shouldComponentUpdate -> ${shouldUpdate}`
    );
    return shouldUpdate;
  }

  render() {
    const { user, isSelected, onSelect } = this.props;
    console.log(`[UserCard ${user.id}] render`);

    return (
      <button
        className={isSelected ? "user-card selected" : "user-card"}
        onClick={() => onSelect(user.id)}
      >
        <span className="user-name">{user.name}</span>
        <span className="user-detail">{user.email}</span>
        <span className="user-detail">{user.company.name}</span>
      </button>
    );
  }
}

/* ==========================================================================
   4. PostsPanel  (updates when props change)
   Receives userId and userName as props. When the userId prop changes it
   loads that user's posts.
   ========================================================================== */
class PostsPanel extends Component {
  constructor(props) {
    super(props);
    console.log("[PostsPanel] constructor");
    this.state = {
      posts: [],
      isLoading: false,
      error: null,
      heading: "",
    };
    // A ref lets us read the list element from the DOM
    this.listRef = React.createRef();
  }

  // Runs before EVERY render (mount and update).
  // Returns an object to merge into state, or null for no change.
  static getDerivedStateFromProps(props) {
    console.log("[PostsPanel] getDerivedStateFromProps");
    return { heading: `Posts by ${props.userName}` };
  }

  componentDidMount() {
    console.log("[PostsPanel] componentDidMount");
    this.fetchPosts();
  }

  // Runs just BEFORE the DOM updates. We read the scroll position here.
  getSnapshotBeforeUpdate(prevProps) {
    console.log("[PostsPanel] getSnapshotBeforeUpdate");
    if (prevProps.userId !== this.props.userId && this.listRef.current) {
      return this.listRef.current.scrollTop;
    }
    return null;
  }

  // Requirement 6 & 12: respond to a changed PROP (userId)
  componentDidUpdate(prevProps, prevState, snapshot) {
    console.log("[PostsPanel] componentDidUpdate, snapshot =", snapshot);

    // Always compare old and new values to avoid an infinite loop
    if (prevProps.userId !== this.props.userId) {
      console.log("[PostsPanel] userId prop changed -> loading new posts");
      this.fetchPosts();
    }

    // Scroll back to the top once the new posts have rendered
    if (prevState.posts !== this.state.posts && this.listRef.current) {
      this.listRef.current.scrollTop = 0;
    }
  }

  componentWillUnmount() {
    console.log("[PostsPanel] componentWillUnmount");
  }

  fetchPosts = async () => {
    this.setState({ isLoading: true, error: null });

    try {
      const response = await fetch(`${POSTS_URL}?userId=${this.props.userId}`);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data = await response.json();
      this.setState({ posts: data, isLoading: false });
    } catch (error) {
      this.setState({ error: error.message, isLoading: false });
    }
  };

  render() {
    console.log("[PostsPanel] render");
    const { heading, posts, isLoading, error } = this.state;

    return (
      <section className="panel">
        <h2>{heading}</h2>

        {isLoading && <p className="status">Loading posts...</p>}
        {error && <p className="status error">Could not load posts: {error}</p>}

        <ul className="post-list" ref={this.listRef}>
          {posts.map((post) => (
            <li key={post.id}>
              <strong>{post.title}</strong>
              <p>{post.body}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }
}

/* ==========================================================================
   5. Dashboard  (main component)
   Fetches users, shows loading/error, supports refresh, updates the title.
   ========================================================================== */
class Dashboard extends Component {
  // ---- MOUNTING: constructor ----
  constructor(props) {
    super(props);
    console.log("[Dashboard] constructor");

    this.state = {
      users: [],
      isLoading: true,
      error: null,
      selectedUserId: null,
      refreshCount: 0,
      lastUpdated: null,
      showWindowSize: true,
      simulateError: false,
      crash: false,
    };

    // Used to avoid setState after the component is gone
    this.isComponentMounted = false;
  }

  // ---- MOUNTING: componentDidMount ----
  // Requirement 2: fetch API data here
  componentDidMount() {
    console.log("[Dashboard] componentDidMount");
    this.isComponentMounted = true;
    this.fetchUsers();
    this.updateDocumentTitle();
  }

  // ---- UPDATING: componentDidUpdate ----
  // Requirement 6: respond to relevant state changes
  componentDidUpdate(prevProps, prevState) {
    console.log("[Dashboard] componentDidUpdate");

    // Update the tab title only when something relevant changed
    const usersChanged = prevState.users !== this.state.users;
    const loadingChanged = prevState.isLoading !== this.state.isLoading;
    const selectionChanged =
      prevState.selectedUserId !== this.state.selectedUserId;

    if (usersChanged || loadingChanged || selectionChanged) {
      this.updateDocumentTitle();
    }

    if (prevState.refreshCount !== this.state.refreshCount) {
      console.log(`[Dashboard] Data refreshed ${this.state.refreshCount} time(s)`);
    }
  }

  // ---- UNMOUNTING: componentWillUnmount ----
  componentWillUnmount() {
    console.log("[Dashboard] componentWillUnmount");
    this.isComponentMounted = false;
    document.title = "React App"; // reset the title
  }

  // Requirement 8: update the browser tab title
  updateDocumentTitle() {
    const { users, isLoading, selectedUserId } = this.state;

    if (isLoading) {
      document.title = "Loading dashboard...";
      return;
    }

    const selectedUser = users.find((user) => user.id === selectedUserId);
    document.title = selectedUser
      ? `${selectedUser.name} | ${this.props.title}`
      : `${this.props.title} (${users.length} users)`;
  }

  // Requirements 2, 3, 4: fetch data, handle loading/error, update state
  fetchUsers = async () => {
    this.setState({ isLoading: true, error: null });

    try {
      const url = this.state.simulateError ? BROKEN_URL : USERS_URL;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (this.isComponentMounted) {
        this.setState({
          users: data,
          isLoading: false,
          lastUpdated: new Date().toLocaleTimeString(),
        });
      }
    } catch (error) {
      if (this.isComponentMounted) {
        this.setState({ error: error.message, isLoading: false });
      }
    }
  };

  // Requirement 5: refresh the data
  handleRefresh = () => {
    this.setState((prevState) => ({ refreshCount: prevState.refreshCount + 1 }));
    this.fetchUsers();
  };

  handleSelectUser = (userId) => {
    this.setState({ selectedUserId: userId });
  };

  // Mounts/unmounts <WindowSize /> so you can see the cleanup in the console
  toggleWindowSize = () => {
    this.setState((prevState) => ({ showWindowSize: !prevState.showWindowSize }));
  };

  // Turns the error simulation on/off, then refreshes the data
  toggleSimulateError = () => {
    this.setState(
      (prevState) => ({ simulateError: !prevState.simulateError }),
      this.handleRefresh // callback runs after the state has updated
    );
  };

  // Makes render() throw, to demonstrate the ErrorBoundary
  triggerCrash = () => {
    this.setState({ crash: true });
  };

  // ---- MOUNTING + UPDATING: render ----
  render() {
    console.log("[Dashboard] render");
    const {
      users, isLoading, error, selectedUserId, refreshCount,
      lastUpdated, showWindowSize, simulateError, crash,
    } = this.state;

    if (crash) {
      throw new Error("Dashboard crashed on purpose (ErrorBoundary demo)");
    }

    const selectedUser = users.find((user) => user.id === selectedUserId);

    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>{this.props.title}</h1>
          <p>
            Last updated: {lastUpdated || "never"} | Refreshes: {refreshCount}
          </p>
        </header>

        {/* Toolbar */}
        <div className="toolbar">
          <button onClick={this.handleRefresh} disabled={isLoading}>
            Refresh data
          </button>
          <button onClick={this.toggleSimulateError}>
            {simulateError ? "Use working API" : "Simulate API error"}
          </button>
          <button onClick={this.toggleWindowSize}>
            {showWindowSize ? "Unmount window size" : "Mount window size"}
          </button>
          <button className="danger" onClick={this.triggerCrash}>
            Trigger render error
          </button>
        </div>

        {showWindowSize && <WindowSize />}

        {/* Requirement 3: loading and error states */}
        {isLoading && <p className="status">Loading users...</p>}
        {error && (
          <p className="status error">
            Could not load users: {error}. Click "Use working API" or Refresh.
          </p>
        )}

        {/* User cards */}
        {!isLoading && !error && (
          <div className="layout">
            <section className="panel">
              <h2>Users</h2>
              <div className="user-list">
                {users.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    isSelected={user.id === selectedUserId}
                    onSelect={this.handleSelectUser}
                  />
                ))}
              </div>
            </section>

            {selectedUser ? (
              <PostsPanel userId={selectedUser.id} userName={selectedUser.name} />
            ) : (
              <section className="panel">
                <h2>Posts</h2>
                <p className="status">Select a user to see their posts.</p>
              </section>
            )}
          </div>
        )}
      </div>
    );
  }
}

/* ==========================================================================
   6. App  (root component)
   ========================================================================== */
class App extends Component {
  render() {
    return (
      <ErrorBoundary>
        <Dashboard title="User Dashboard" />
      </ErrorBoundary>
    );
  }
}

/* --------------------------------------------------------------------------
   LIFECYCLE METHOD DOCUMENTATION (Requirement 13)
   --------------------------------------------------------------------------
   MOUNTING PHASE (component is created and added to the page)
   - constructor()                  Runs first. Sets the initial state and
                                    binds/creates methods.
   - static getDerivedStateFromProps()
                                    Runs before every render. Copies/derives
                                    state from props. Must return an object
                                    (or null). Used in <PostsPanel />.
   - render()                       Describes the UI. Must be pure: no API
                                    calls and no setState inside it.
   - componentDidMount()            Runs once after the first render. Best
                                    place for API calls, timers, and event
                                    listeners.

   UPDATING PHASE (props or state change)
   - shouldComponentUpdate()        Decides whether to re-render. Returns
                                    true or false. Used in <UserCard /> to
                                    skip pointless re-renders.
   - getSnapshotBeforeUpdate()      Runs just before the DOM changes. Lets us
                                    read DOM info (like scroll position). Its
                                    return value goes to componentDidUpdate.
   - componentDidUpdate()           Runs after an update. Used to react to
                                    changes (new props/state). Always wrap
                                    setState or fetch inside an "if" that
                                    compares old and new values, otherwise you
                                    get an infinite loop.

   UNMOUNTING PHASE (component is removed from the page)
   - componentWillUnmount()         Cleanup: remove event listeners, stop
                                    timers, cancel requests.

   ERROR HANDLING (used in <ErrorBoundary />)
   - static getDerivedStateFromError()
                                    Runs when a child throws while rendering.
                                    Returns new state so a fallback UI can show.
   - componentDidCatch()            Runs after the error is caught. Used for
                                    logging the error.

   DEPRECATED (do NOT use in new code)
   - componentWillMount             -> use constructor / componentDidMount
   - componentWillReceiveProps      -> use componentDidUpdate or
                                       getDerivedStateFromProps
   - componentWillUpdate            -> use getSnapshotBeforeUpdate
   (Their UNSAFE_ versions still exist but are also discouraged.)

   LIFECYCLE METHODS vs useEffect (hooks)
   - componentDidMount            ->  useEffect(() => {...}, [])
   - componentDidUpdate           ->  useEffect(() => {...}, [dependency])
   - componentWillUnmount         ->  the cleanup function returned from
                                       useEffect: return () => {...}
   --------------------------------------------------------------------------
   EXPECTED CONSOLE ORDER ON PAGE LOAD (Requirement 11)
   Dashboard constructor -> Dashboard render -> UserCard (none yet)
   -> WindowSize constructor -> WindowSize render -> WindowSize componentDidMount
   -> Dashboard componentDidMount (API call starts)
   -> Dashboard render (data arrives) -> UserCard constructor/render/didMount
   -> Dashboard componentDidUpdate
   Children mount BEFORE their parent's componentDidMount runs.
   ========================================================================== */
   
export default App;