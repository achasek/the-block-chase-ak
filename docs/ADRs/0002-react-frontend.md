# 0002 React Frontend

## Status

Accepted

## Context

This project requires a functional frontend for browsing vehicle inventory, viewing vehicle details, and placing bids. The application will run in a web browser and must be usable on desktop and mobile.

## Decision

The frontend will be built with [React](https://react.dev/) using [Vite](https://vite.dev/) for the development and build tooling.

React is an obvious choice for this repository because it provides a well-established component model, a strong ecosystem, and a straightforward path from a small prototype to a more complete application.

Vite provides a fast local development server and focused build tooling for the React frontend. The React frontend will use modern component conventions and remain compatible with the repository's NPM package setup.

## Consequences

The project will use React components and JSX for the frontend. NPM scripts will provide local development, linting, building, and preview commands.

The frontend is implemented as a client-side application, so it can initially use the included vehicle data directly. Future data fetching and application state can be introduced as the prototype grows.
