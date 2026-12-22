
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor

app = Flask(__name__)
CORS(app)


def get_db_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "database"),
        database=os.getenv("DB_NAME", "studentdb"),
        user=os.getenv("DB_USER", "admin"),
        password=os.getenv("DB_PASSWORD", "admin123"),
        port=os.getenv("DB_PORT", "5432")
    )


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "Backend is running"})


@app.route("/api/students", methods=["GET"])
def get_students():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    cur.execute("""
        SELECT id, name, email, phone, gender, course,
               department, semester, created_at
        FROM students
        ORDER BY id DESC
    """)

    students = cur.fetchall()
    cur.close()
    conn.close()

    return jsonify(students)


@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json() or {}

    required = ["name", "email", "phone", "gender",
                "course", "department", "semester"]

    if any(not str(data.get(field, "")).strip() for field in required):
        return jsonify({"error": "Please complete all required fields."}), 400

    try:
        semester = int(data["semester"])
        if semester < 1 or semester > 8:
            return jsonify({"error": "Semester must be between 1 and 8."}), 400

        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        cur.execute("""
            INSERT INTO students
            (name, email, phone, gender, course, department, semester)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, name, email, phone, gender,
                      course, department, semester, created_at
        """, (
            data["name"].strip(),
            data["email"].strip(),
            data["phone"].strip(),
            data["gender"].strip(),
            data["course"].strip(),
            data["department"].strip(),
            semester
        ))

        student = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()

        return jsonify({
            "message": "Student added successfully!",
            "student": student
        }), 201

    except psycopg2.IntegrityError:
        conn.rollback()
        conn.close()
        return jsonify({"error": "This email is already registered."}), 409

    except Exception as error:
        return jsonify({"error": str(error)}), 500


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json() or {}

    required = ["name", "email", "phone", "gender",
                "course", "department", "semester"]

    if any(not str(data.get(field, "")).strip() for field in required):
        return jsonify({"error": "Please complete all required fields."}), 400

    try:
        semester = int(data["semester"])
        if semester < 1 or semester > 8:
            return jsonify({"error": "Semester must be between 1 and 8."}), 400

        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        cur.execute("""
            UPDATE students
            SET name=%s, email=%s, phone=%s, gender=%s,
                course=%s, department=%s, semester=%s
            WHERE id=%s
            RETURNING id, name, email, phone, gender,
                      course, department, semester, created_at
        """, (
            data["name"].strip(), data["email"].strip(),
            data["phone"].strip(), data["gender"].strip(),
            data["course"].strip(), data["department"].strip(),
            semester, student_id
        ))

        student = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()

        if not student:
            return jsonify({"error": "Student not found."}), 404

        return jsonify({"message": "Student updated successfully!", "student": student})

    except Exception as error:
        return jsonify({"error": str(error)}), 500


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("DELETE FROM students WHERE id=%s RETURNING id", (student_id,))
    deleted = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()

    if not deleted:
        return jsonify({"error": "Student not found."}), 404

    return jsonify({"message": "Student deleted successfully!"})


@app.route("/api/reports", methods=["GET"])
def student_reports():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    cur.execute("SELECT COUNT(*) AS total_students FROM students")
    total = cur.fetchone()["total_students"]

    cur.execute("""
        SELECT department, COUNT(*) AS total
        FROM students
        GROUP BY department
        ORDER BY department
    """)
    departments = cur.fetchall()

    cur.execute("""
        SELECT semester, COUNT(*) AS total
        FROM students
        GROUP BY semester
        ORDER BY semester
    """)
    semesters = cur.fetchall()

    cur.execute("""
        SELECT gender, COUNT(*) AS total
        FROM students
        GROUP BY gender
        ORDER BY gender
    """)
    genders = cur.fetchall()

    cur.close()
    conn.close()

    return jsonify({
        "total_students": total,
        "departments": departments,
        "semesters": semesters,
        "genders": genders
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
