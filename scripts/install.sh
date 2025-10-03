#!/bin/bash

# InfoSecManager Installation Script
# This script automates the complete setup process

set -e  # Exit on any error

echo "🔐 InfoSecManager Installation Script"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
check_node() {
    print_status "Checking Node.js installation..."
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js found: $NODE_VERSION"
        
        # Check if version is 18+
        MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
        if [ "$MAJOR_VERSION" -lt 18 ]; then
            print_error "Node.js version 18+ required. Current: $NODE_VERSION"
            exit 1
        fi
    else
        print_error "Node.js not found. Please install Node.js 18+ from https://nodejs.org/"
        exit 1
    fi
}

# Check if npm is installed
check_npm() {
    print_status "Checking npm installation..."
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_success "npm found: $NPM_VERSION"
    else
        print_error "npm not found. Please install npm."
        exit 1
    fi
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    npm install
    print_success "Dependencies installed successfully"
}

# Setup environment
setup_environment() {
    print_status "Setting up environment configuration..."
    
    if [ ! -f .env.local ]; then
        if [ -f .env.example ]; then
            cp .env.example .env.local
            print_success "Environment file created from template"
        else
            # Create basic .env.local
            cat > .env.local << EOF
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_EXPIRES_IN=24h
API_BASE=http://localhost:3001/api
REPL_ID=local-development
EOF
            print_success "Environment file created with secure defaults"
        fi
    else
        print_warning "Environment file already exists, skipping..."
    fi
}

# Run health check
run_health_check() {
    print_status "Running health check..."
    if npm run health-check; then
        print_success "Health check passed"
    else
        print_warning "Health check failed - some issues may need manual resolution"
    fi
}

# Seed database
seed_database() {
    print_status "Seeding database with initial data..."
    if npm run seed; then
        print_success "Database seeded successfully"
    else
        print_warning "Database seeding failed - using in-memory storage"
    fi
}

# Main installation process
main() {
    echo
    print_status "Starting InfoSecManager installation..."
    echo
    
    check_node
    check_npm
    install_dependencies
    setup_environment
    run_health_check
    seed_database
    
    echo
    print_success "Installation completed successfully!"
    echo
    echo "🚀 Quick Start Commands:"
    echo "  npm run dev:full    # Start both frontend and backend"
    echo "  npm run dev         # Start frontend only"
    echo "  npm run dev:server  # Start backend only"
    echo
    echo "🌐 Access URLs:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend:  http://localhost:3001"
    echo
    echo "👤 Default Login:"
    echo "  Email:    admin@infosec.local"
    echo "  Password: Admin123!"
    echo
    print_warning "Remember to change default passwords in production!"
}

# Run main function
main "$@"
