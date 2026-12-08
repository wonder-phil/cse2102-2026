import threading
import time
from flask import Flask, jsonify

app = Flask(__name__)

class AtomicCounter:
    def __init__(self, initial=0):
        self._value = initial
        self._lock = threading.Lock()

    def increment(self):
        with self._lock:
            self._value += 1
            return self._value

    def decrement(self):
        with self._lock:
            self._value -= 1
            return self._value

    @property
    def value(self):
        with self._lock:
            return self._value

# Initialize the atomic counter
active_requests = AtomicCounter()

@app.route("/do/work", methods=["GET"])
def do_work():
    # 1. Atomically increment and get the current load instantly
    current_load = active_requests.increment()
    print(f"[SERVER] Request received. Active concurrent requests: {current_load}")

    try:
        # 2. Slow operation runs completely unblocked in parallel
        time.sleep(2) 
        
        return jsonify({
            "status": "success", 
            "message": f"Work completed! {time.time_ns() % 2000000}"
        }), 200
        
    finally:
        # 3. Atomically decrement when the request finishes
        final_load = active_requests.decrement()
        print(f"[SERVER] Request finished. Active concurrent requests: {final_load}")
if __name__ == "__main__":
    # Ensure threaded=True so Flask handles multiple concurrent requests
    app.run(host="0.0.0.0", port=5001, threaded=True)