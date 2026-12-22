
import unittest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


class StudentManagementTests(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        options = webdriver.ChromeOptions()
        options.add_argument("--start-maximized")
        cls.driver = webdriver.Chrome(options=options)
        cls.wait = WebDriverWait(cls.driver, 15)
        cls.driver.get("http://localhost:30080")

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()

    def test_1_homepage_loads(self):
        self.assertIn("UniManage", self.driver.title)
        self.assertTrue(
            self.wait.until(
                EC.visibility_of_element_located((By.ID, "dashboard"))
            )
        )

    def test_2_registration_form_validation(self):
        self.wait.until(
            EC.element_to_be_clickable(
                (By.CSS_SELECTOR, '[data-page="add-student"]')
            )
        ).click()

        form = self.wait.until(
            EC.visibility_of_element_located((By.ID, "studentForm"))
        )

        self.assertTrue(form.is_displayed())
        self.assertTrue(
            self.driver.find_element(By.ID, "name").get_attribute("required")
        )
        self.assertTrue(
            self.driver.find_element(By.ID, "email").get_attribute("required")
        )

    def test_3_backend_api_connection(self):
        self.driver.get("http://localhost:30080/api/students")

        response = self.wait.until(
            EC.presence_of_element_located((By.TAG_NAME, "pre"))
        )

        self.assertIn("Zaryan", response.text)
        self.assertIn("Hamna", response.text)
        self.assertIn("Ali", response.text)


if __name__ == "__main__":
    unittest.main(verbosity=2)
