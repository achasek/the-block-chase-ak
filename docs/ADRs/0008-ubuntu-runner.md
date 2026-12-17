# 0008 Ubuntu Runner for Regression Checks

## Status

Accepted

## Context

Pull requests targeting `main` need automated regression checks. The project
uses Node.js and npm for its tests, linting, type checking, and build; its
current checks do not require a separate database or other containerized
service. This repo is a limited showcase of coding practices and, therefor, any custom image-based workflow is out of scope.

## Decision

Run the pull request regression workflow directly on a GitHub-hosted
`ubuntu-latest` runner with Node.js 24 and dependencies installed using
`npm ci`. Docker is not required for the current checks.

## Consequences

The workflow can run the existing tests, linters, type check, and build without
maintaining a container image. The hosted runner image may change over time, so
it is not identical to a pinned deployment environment. Reconsider containers
if future tests need external services or must verify a specific deployment
image. See the [regression workflow](../../.github/workflows/regression.yml).
