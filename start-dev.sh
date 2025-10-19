#!/bin/bash

echo "Starting NutriHelp Development Environment..."
echo

echo "Starting NutriHelp App..."
npm start &
APP_PID=$!

echo
echo "NutriHelp app is starting..."
echo "Check the Expo CLI output for the URL"
echo
echo "Press Ctrl+C to stop the app"

# Function to cleanup processes
cleanup() {
    echo "Stopping app..."
    kill $APP_PID 2>/dev/null
    exit
}

# Trap Ctrl+C
trap cleanup INT

# Wait for process
wait
