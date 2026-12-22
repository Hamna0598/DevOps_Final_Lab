import sys
import os
import unittest

sys.path.insert(0, os.path.abspath("backend"))

from app import app


class StudentAPITests(unittest.TestCase):

    def setUp(self):
        app.config["TESTING"] = True
        self.client = app.test_client()

    def test_homepage_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["status"], "Backend is running")

    def test_student_form_validation(self):
        response = self.client.post(
            "/api/students",
            json={}
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)

    def test_invalid_semester(self):
        response = self.client.post(
            "/api/students",
            json={
                "name": "Test Student",
                "email": "test@example.com",
                "phone": "03001234567",
                "gender": "Male",
                "course": "Computer Science",
                "department": "CS",
                "semester": 10
            }
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)


if __name__ == "__main__":
    unittest.main()
