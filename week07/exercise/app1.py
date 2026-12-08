import threading
import time
from flask import Flask, jsonify

app = Flask(__name__)

active_requests = 0
request_lock = threading.Lock()


@app.route("/do/work", methods=["GET"])
def do_work():
  global active_requests

  with request_lock:
    active_requests += 1
    current_load = active_requests

  print(
      f"[SERVER] Request received. Active concurrent requests({time.time_ns() % (1000*1000*2000)}):"
      f" {current_load}"
  )

  try:
    # Simulate slow database query or downstream dependency
    time.sleep(2*current_load)
    return (
        jsonify({"status": "success", "message": "Work completed!" + str( time.time_ns() % (1000*1000*2000) ) }),
        200,
    )
  finally:
    with request_lock:
      active_requests -= 1
    print(
        f"[SERVER] Request finished. Active concurrent requests ({time.time_ns() % (1000*1000*2000)}):"
        f" {active_requests}"
    )


if __name__ == "__main__":
  # Ensure threaded=True so Flask handles multiple concurrent requests
  app.run(host="0.0.0.0", port=5000, threaded=True)