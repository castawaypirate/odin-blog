# backlog
- don't forget helmet and rateLimit (for some reason)
- ask agent what did I not implement about refresh token (maybe this was about rotation)

- refresh token rotation + revoked field for refresh tokens (optional)
- session id (meaning refresh token id) in the access token, checked per request (optional)
- refresh endpoint call for author app should check if user is author (optional)
- react app that uses context inside loaders and can hit authorized endpoints with access token in the loader level (optional)

- author's comment carries a badge (skipped)
- reviewed button which can be pressed by authors to indicate that they reviewed the post - unreviewed posts in review page are styled differently - after author edits the post and updates review counter is zeroed and the post is shown again in review as unreviewed (skipped)

# done
- styles
- cron job to clean up the expired refresh tokens
- comments (feedback) in review are shown only to authors in review page
- comments on publish
- post will have three states drafts, review, published ... so drafts will be only for the owner on the author app, review will be displayed to authors on reader app (maybe leave different kind of comments there) and published for all on the reader app
- search in both dashboards and review posts page
- handle usePosts errors better and find ways to test them
- filters in author dashboard to show posts with specific state or states
- edit post (in edit mode you can change the state of the post)
- author dashboard (view/edit/delete for each post)
- create post
- login/register pages for author and reader apps 
- loading elements while fetching (kinda done)
- refresh token wrapper frontend
- logout reader app
- logout
- refresh token
- login/register endpoints + passport-jwt


# targets
- [27/11] fixes and deployment
- [25/11] styles and deployment (didn't get it)
- [24/11] edit review comment and publish comments
- [10/11] comments api, review comments show on review posts both for author and reader app
- [9/11] home with published and search, view post page, review articles page and review post page
- [8/11] error handling
- [7/11] view post and loading
- [6/11] author create post
- [31/10] custom hook fetch all posts 
- [30/10] author app protected routes + register author + posts endpoints
- [29/10] refresh token wrapper frontend
- [28/10] apiService abstraction layer
- [22/10] preserve state after login + logout
- [21/10] login page + fetch request
- [20/10] refresh tokens
- [19/10] login/register endpoints (without refresh tokens)


# planned
- [for the next time (below we have current dates)]: 
    - [25/11] styles
    - [10/11] edit review comment and comments for published posts
    - [9/11] comments (review and publish) first api then reader app
    - [8/11] whatever [7/11] has on, also start with opencode findings
    - [7/11] get published posts on reader home page and review articles on review page and start comments for review first
    - [6/11] fix view post, add loading to dashboard and view post
    - [31/10] just finished custom hook to fetch posts display them and create form next I think 


# takeaways
- [26/11 - 27/11]:
    - ids aren't secret so you can pass them to requests in order to check things like ownership of comments
    - validation errors echoed the typed password back to the client so we had to use withDefaults function from the validationResult import of express-validator and export it back
- [25/11]:
    - load comments on the post with the userId and add userId to the /me request to check the ownership of each comment
- [10/11]: 
    - comments load on post request
    - to select inside include to select specific fields
    - if you push into a state array and then set it, the reference didn't change and React cannot know - so you (prev) => ... inside the the set state
    - from /review/1 page to /review/2 page we render the same component so React keeps the old state - best practice way to reset the state is to split the component to two components and use key={...} on the contained component
    - use and id to disable specific row's button, to handle more deletions use array

- [9/11]:
    - ?? nullish coalescing operator uses the right side only when the left side is missing
- [8/11]: 
    - make backend return a specific format when responds with error so it can be easily handle by frontend
    - every custom hook function returns of the 3 shapes
    - there will be responses where the body will be either empty or something else besides json - so we made a util function to handle and format errors before passing them to the component that will display them
    - remember to disable buttons after executing request till get a response back or fail to avoid double requests
- [7/11]:
    - put string or numbers in dependency arrays instead of objects (params vs id)
    - we use abort controller in the the useEffects that run on components that mount and unmount many times after application startup like pages or other componenets that are used often - no abort to auth provider useEffect because it mounts once on application startup
- [6/11]:
    - effects ran two times on StrictMode because React mounts, unmounts and mounts again the component - on unmount effects run cleanup
    - inside map after => use () to indicate return
- [31/10]:
    - instead of sending access token in every request we had to use withRetry function in order for the whole refresh flow to be applied correctly
    - if withRetry refresh returns 401 user and token are removed and because user state was changed AuthContext was re-rendered, so after this guards could catch that see no user in state an redirect the user to login
    - we had a 6 logs were printed on page reload situation which was because React at first mounts components for starters without run useEffect (two times because of strict mode), then useEffect ran two times (strict mode) and useEffect called custom hook two times which changed state so we had two more renders so two more prints
    - use await where you need to wait and use what is returned from somewhere - you don't have to use async/await throughout the whole chain of functions
    - functions called inside a useEffect that are in its dependency array and are not using useCallback will trigger effects to re-run - useCallback keeps the same function reference
    - useCallback refresh dependency array is empty because it the function implementation doesn't use state variable - module level import (authService), ref and state setters don't have to be included in the dependency array
    - when you use useCallback you got to respect the chain of functions, so it must be used when a function is in the dependency array of another useCallback
- [30/10]:
    - token stored in React ref can intercept by XSS attack (wrapping fetch, call /refresh, digging into React internals) - the reason this approach is used is that access token is short-lived - real defence against XSS attacks is React itself (dangerouslySetInnerHTML, DOMPurify, CSP header) - although is still better than localstorage
    - attackers can manipulate the login request from the author app to the api and receive a valid access token for a user role user - same can happen with creating a different endpoint - except client side guards (which is not defence it is just ui) the only other way to secure the application is to guard author endpoints
    - useEffect on component init can cause race conditions that's why you need to use AbortController or and ignore flag
- [29/10]:
    - wrapper function takes inner function as parameter, execute it once, sees status and then refreshes or returns execution result - after one refresh you return the status from refresh or you execute function again and return result
    - refresh retries have 3 outcomes - one success you return the request result, one 401 you log out the user and one 500 or something went wrong where you do nothing
    - also the wrapper function takes as argument a arrow function and call the wrapper function to wrap the request line and not the whole login for example
    - loading state implementation in my case is a state variable living the in component that gets the results of the requests - before executing the request you set it to true and at the end of the request no matter the result you set it to false - then you can inject it inside components and render things with an if
    - for guards create extra components, inject the user state and <Navigate to="" /> based on conditions - then wrap the components in the routes.jsx
    - you can set vite proxy in th vite.config.js to make the requests to target - broswer hits the_site/api then vite backend sees that api is a rule under proxy and sends the request to target set under api rule - then because of the changeOrigin changes the request's host header to target so backend sees that the request comes from the same origin - that way you can bypass cors (but better do not unset it in the server) - also this is for development and also by using this you don't need .env files for the base api url
    - vite proxy is for dev only - production needs other configurations
    - the browser enforces cors but the server is the one that sets the policy
    - based on the request some what a preflight and some not - if the preflight is rejected the actual request never leaves the broswer
- [28/10]:
    - we need a wrapper function to do retries with the refresh token if the user gets 401
    - we have 3 cases 200, 401 and 500 - only in 401 we setUser(null)
- [22/10]:
    - use ref for token because ui never displays them
    - export functions from context, import them inside pages/components and use them - they will update the variables stored in state (this is the current pattern we use now)
    - {{value}} to pass context variables and functions to children but it is bad for performance because it creates a new object every new re-render
    - makes no difference to put ref variable in dependency array because the reference in memory stays the same during re-renders
    - to logout just put an onClick on the NavLink of logout
- [21/10]:
    - Loaders and middleware run outside React, so they can’t use useContext. Three approaches came out of that: A, everything in React (chosen); B, the router fetches the user; C, a hybrid with a ref plus a wrapper. Fetch instead of axios is fine, you just write the wrapper yourself
- [20/10]:
    - /refresh should not be guarded, the check is done with the refresh cookie value looks at the database and sees the information it needs to return unauthorized or to create new access token
    - in each request we query the database because of passport-jwt which does this to fetch the user and attaches it to req
    - postman authorization header with bearer token selected doesnt need "Bearer" before the token
    - in login and register we generate new both access and refresh tokens
    - cookie-parser to parse cookies from request and to save we use httpOnly: true, secure: false for development, maxAge: same with expiresAt of the refresh token and sameSite: "lax" for browser to withhold the cookie on cross-site POSTs
    - clearCookie to delete with the above information but without the maxAge
    - gte to compare dates or values inside prisma query
    - middleware functions that need extra parameter need a wrapper function (if you do test(req, res, next) while you are adding it as middleware it will call itself and break where the wrapper function test(parameter) it will call itself and return a function and that function will function as the middleware)
- [19/10]:
    - a secure enough implementation is jwt access tokens + refresh tokens where access tokens are saved to the react's state management system and refresh tokens are delivered through cookies
    - refresh tokens are saved in the database and each user may have many refresh tokens (this serves the purpose of the same user being logged in to the application from several devices for example)
    - passport-jwt strategy (which needs passport also to work) is used for guarding the routes and what it does is to verify the signature and the expiry of the jwt and see if user is legit
