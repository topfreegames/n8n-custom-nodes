#!/usr/bin/env python3
"""
Cross-platform script to start n8n with AppStore Connect custom node.
Works on Windows, macOS, and Linux.
"""

import os
import sys
import json
import time
import atexit
import signal
import shutil
import subprocess
import platform
from pathlib import Path
from urllib.request import urlopen
from urllib.error import URLError

# Global process references for cleanup
ngrok_process = None
n8n_process = None
cleanup_called = False


def print_step(emoji, message):
    """Print a colored step message."""
    print(f"{emoji} {message}")


def kill_process_safely(process, name):
    """Safely kill a specific process by its PID."""
    if not process:
        return
    
    try:
        pid = process.pid
        print(f"Stopping {name} (PID: {pid})...")
        
        # Check if process is still running
        if process.poll() is None:
            # Try graceful termination first
            process.terminate()
            try:
                process.wait(timeout=3)
                print(f"✓ {name} stopped gracefully")
                return
            except subprocess.TimeoutExpired:
                pass
        
        # If still running, force kill
        if process.poll() is None:
            print(f"Force killing {name}...")
            process.kill()
            try:
                process.wait(timeout=2)
                print(f"✓ {name} force killed")
            except subprocess.TimeoutExpired:
                print(f"⚠️  {name} (PID: {pid}) did not respond to kill signal")
                # As a last resort, use OS-level kill on this specific PID only
                try:
                    if platform.system() == "Windows":
                        subprocess.run(["taskkill", "/F", "/PID", str(pid)], 
                                      stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
                    else:
                        os.kill(pid, signal.SIGKILL)
                    print(f"✓ {name} killed via OS")
                except Exception as e:
                    print(f"❌ Could not kill {name}: {e}")
    except Exception as e:
        print(f"Error stopping {name}: {e}")


def cleanup(signum=None, frame=None):
    """Cleanup function to stop ngrok and n8n - ONLY processes we created."""
    global cleanup_called
    
    if cleanup_called:
        return
    cleanup_called = True
    
    print("\n🧹 Cleaning up (only our processes)...")
    
    # Stop n8n first (if we started it)
    if n8n_process:
        kill_process_safely(n8n_process, "n8n")
    
    # Stop ngrok (if we started it)
    if ngrok_process:
        kill_process_safely(ngrok_process, "ngrok")
    
    print("✅ Cleanup complete - only stopped processes started by this script")
    
    if signum is not None:
        sys.exit(0)


def find_ngrok():
    """Find ngrok executable."""
    return shutil.which("ngrok")


def start_ngrok():
    """Start ngrok tunnel and return the public URL."""
    global ngrok_process
    
    ngrok_path = find_ngrok()
    if not ngrok_path:
        print_step("⚠️", "ngrok not found, using localhost only")
        return "http://localhost:5678"
    
    print_step("✓", f"Found ngrok at: {ngrok_path}")
    
    # Start ngrok in background
    print_step("🚀", "Starting ngrok tunnel...")
    try:
        ngrok_process = subprocess.Popen(
            [ngrok_path, "http", "5678"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        print_step("✅", f"ngrok started (PID: {ngrok_process.pid})")
        
        # Wait for ngrok to start
        print_step("⏳", "Getting tunnel URL...")
        time.sleep(5)
        
        # Get tunnel URL from ngrok API
        try:
            with urlopen("http://127.0.0.1:4040/api/tunnels") as response:
                data = json.loads(response.read().decode())
                if data.get("tunnels"):
                    tunnel_url = data["tunnels"][0]["public_url"]
                    print_step("🌐", f"Tunnel URL: {tunnel_url}")
                    return tunnel_url
        except (URLError, json.JSONDecodeError, KeyError):
            pass
        
        print_step("⚠️", "Could not get tunnel URL, using localhost")
        return "http://localhost:5678"
        
    except Exception as e:
        print_step("⚠️", f"Failed to start ngrok: {e}")
        return "http://localhost:5678"


def build_project():
    """Build the custom node project."""
    print_step("📦", "Building custom node...")
    try:
        result = subprocess.run(
            ["npm", "run", "build"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True
        )
        if result.returncode != 0:
            print_step("❌", f"Build failed: {result.stderr}")
            sys.exit(1)
        print_step("✅", "Build completed successfully")
    except Exception as e:
        print_step("❌", f"Build failed: {e}")
        sys.exit(1)


def setup_n8n_custom_node():
    """Set up the custom node in n8n's custom directory."""
    home = Path.home()
    n8n_custom_dir = home / ".n8n" / "custom"
    node_modules_dir = n8n_custom_dir / "node_modules" / "@topfreegames"
    
    # Create directory structure
    node_modules_dir.mkdir(parents=True, exist_ok=True)
    
    print_step("🔗", "Linking custom node in n8n directory...")
    
    current_dir = Path.cwd()
    symlink_target = node_modules_dir / "n8n-nodes-appstore"
    
    # Remove existing symlink/directory if it exists
    if symlink_target.exists() or symlink_target.is_symlink():
        if symlink_target.is_symlink():
            symlink_target.unlink()
        else:
            shutil.rmtree(symlink_target)
    
    # Create symlink
    try:
        if platform.system() == "Windows":
            # On Windows, use junction or require admin for symlinks
            import ctypes
            if ctypes.windll.shell32.IsUserAnAdmin():
                symlink_target.symlink_to(current_dir, target_is_directory=True)
            else:
                # Use junction as fallback (doesn't require admin)
                subprocess.run(
                    ["mklink", "/J", str(symlink_target), str(current_dir)],
                    shell=True,
                    check=True
                )
        else:
            symlink_target.symlink_to(current_dir)
        
        print_step("✅", f"Created symlink: {symlink_target} -> {current_dir}")
    except Exception as e:
        print_step("❌", f"Failed to create symlink: {e}")
        sys.exit(1)
    
    # Copy .env file if it exists
    env_file = current_dir / ".env"
    if env_file.exists():
        shutil.copy(env_file, n8n_custom_dir / ".env")
        print_step("✅", "Copied .env file to n8n custom directory")
    else:
        print_step("⚠️", ".env file not found in project directory")
    
    return n8n_custom_dir


def start_n8n(n8n_custom_dir, tunnel_url):
    """Start n8n server."""
    global n8n_process
    
    print()
    print_step("🎯", "Starting n8n...")
    print_step("📱", "Access n8n at: http://localhost:5678")
    if tunnel_url != "http://localhost:5678":
        print_step("🌐", f"Public tunnel at: {tunnel_url}")
    print_step("🎪", "Your AppStore Connect node should be available in the node palette!")
    print()
    print("Press Ctrl+C to stop both n8n and ngrok")
    print()
    
    # Set environment variable
    env = os.environ.copy()
    env["WEBHOOK_TUNNEL_URL"] = tunnel_url
    
    # Start n8n
    try:
        n8n_process = subprocess.Popen(
            ["n8n", "start"],
            cwd=str(n8n_custom_dir),
            env=env
        )
        n8n_process.wait()
    except KeyboardInterrupt:
        cleanup()
    except Exception as e:
        print_step("❌", f"Failed to start n8n: {e}")
        cleanup()


def main():
    """Main execution function."""
    # Set up signal handlers for cleanup
    signal.signal(signal.SIGINT, cleanup)
    signal.signal(signal.SIGTERM, cleanup)
    
    # Also register cleanup with atexit
    atexit.register(cleanup)
    
    print_step("🚀", "Starting n8n with AppStore Connect node and ngrok...")
    
    # Start ngrok
    tunnel_url = start_ngrok()
    
    # Build project
    build_project()
    
    # Set up custom node
    n8n_custom_dir = setup_n8n_custom_node()
    
    # Start n8n
    start_n8n(n8n_custom_dir, tunnel_url)


if __name__ == "__main__":
    main()

