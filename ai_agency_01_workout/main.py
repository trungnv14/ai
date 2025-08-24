from flask import Flask, render_template, request, Response, flash, jsonify
import os
import logging
from dotenv import load_dotenv

import agents
import system_messages

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('FLASK_SECRET_KEY', 'workout-planner-secret-key-2024')

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.route('/download_text_file')
def download_text_file():
    return Response(
        doc,
        mimetype='application/msword',
        headers={'Content-disposition': 'attachment; filename=workout.doc'})


@app.route('/', methods=['GET', 'POST'])
def index():
    response_text = ""
    error_message = ""

    if request.method == 'POST':
        try:
            days_option = request.form.getlist('days')
            selected_options = request.form.getlist('option')
            level_option = request.form.getlist('level')

            # Validate input
            if not days_option or not selected_options or not level_option:
                error_message = "Vui lòng điền đầy đủ thông tin!"
                return render_template('index.html', response_text=response_text, error_message=error_message)

            logger.info(f"Generating workout plan for: {days_option} days, {selected_options}, {level_option}")

            # Generate workout plan using AI
            agents.user_proxy.initiate_chat(
                agents.fitness_expert,
                message=system_messages.get_initiate_message(days_option, selected_options, level_option),
            )

            last_message = agents.user_proxy.last_message()["content"]
            response_text = last_message

            global doc
            doc = response_text

            logger.info("Workout plan generated successfully")

        except Exception as e:
            logger.error(f"Error generating workout plan: {str(e)}")
            error_message = f"Lỗi khi tạo kế hoạch tập luyện: {str(e)}"

    return render_template('index.html', response_text=response_text, error_message=error_message)


# Health check endpoint
@app.route('/health')
def health_check():
    return jsonify({"status": "healthy", "service": "Workout Planner"})

if __name__ == '__main__':
    # Configuration for network deployment
    host = os.getenv('FLASK_HOST', '0.0.0.0')  # 0.0.0.0 để truy cập từ mạng nội bộ
    port = int(os.getenv('FLASK_PORT', 5001))
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'

    logger.info(f"Starting Workout Planner on {host}:{port}")
    logger.info(f"Access from network: http://<your-ip>:{port}")

    app.run(host=host, port=port, debug=debug)
