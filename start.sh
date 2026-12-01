#!/bin/bash
cd ~/alpha-bg
(sleep 4; xdg-open http://localhost:8765 >/dev/null 2>&1) &
exec ./venv/bin/python alpha.py
