.PHONY: help setup install dev build up down lint preview refresh clear-all dashboard links

# Default target
.DEFAULT_GOAL := help

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# --- Local Development ---

install: ## Install project dependencies
	@echo "Installing dependencies..."
	npm install

dev: ## Start the Vite development server
	npm run dev

build: ## Build the project for production (Type check + Vite build)
	npm run build

lint: ## Run ESLint to check for code issues
	npm run lint

preview: ## Preview the production build locally
	npm run preview

# --- Utilities ---

setup: ## Install dependencies, build images, and start the project
	@echo "Setting up project..."
	@$(MAKE) install
	@$(MAKE) build
	@$(MAKE) up
	@echo "Setup complete."


up: ## Start the project in Docker
	@if [ -f docker-compose.yml ]; then \
		docker compose up -d; \
	else \
		echo "No docker-compose.yml found. Building and running with Docker CLI..."; \
		docker build -t aura-erp-admin-panel . && \
		(docker rm -f aura-erp-admin-panel || true) && \
		docker run -d -p 5173:5173 --name aura-erp-admin-panel --network aura-erp-backend_default -e VITE_API_URL=http://backend:5000 aura-erp-admin-panel; \
	fi
	@$(MAKE) links

dashboard: links ## Alias for links

links: ## Show links to the project services
	@echo "===================================================="
	@echo "                AURA ERP ADMIN PANEL                "
	@echo "===================================================="
	@echo "Admin Panel (Local) : http://localhost:5173"
	@echo "Admin Interface      : http://localhost:5173/admin"
	@echo "===================================================="
	@echo "Note: Ensure the backend is running at :5000"
	@echo "===================================================="

down: ## Stop the project Docker container
	@if [ -f docker-compose.yml ]; then \
		docker compose down; \
	else \
		docker stop aura-erp-admin-panel || true; \
		docker rm aura-erp-admin-panel || true; \
	fi

refresh: ## Clear local artifacts, reinstall dependencies, and rebuild
	@echo "Refreshing project (clean install + build)..."
	@rm -rf node_modules dist
	@npm install
	@npm run build
	@echo "Project refreshed successfully."

clear-all: ## Delete node_modules, dist, docker containers, volumes, and images
	@echo "Cleaning up all project artifacts (Local and Docker)..."
	@if [ -f docker-compose.yml ]; then \
		docker compose down -v --rmi all; \
	fi
	@rm -rf node_modules dist
	@npm cache clean --force
	@docker system prune -f
	@echo "Cleanup complete."

