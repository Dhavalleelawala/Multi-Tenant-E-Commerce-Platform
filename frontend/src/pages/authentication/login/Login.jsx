import React, { useState } from 'react';
import { FloatingLabel, Form, Button } from "react-bootstrap";
import { Link } from 'react-router-dom';
const Login = () => {

  const [userData, setUserData] = useState({
    email: "",
    password: ""
  });

  function submitDetails(event) {
    setUserData((prev) => (
      {
        ...prev,
        [event.target.name]: event.target.value
      }
    ));
  }

  function handleSubmit(event){
    event.preventDefault();
    console.log(userData);
    setUserData({
      email:"",
      password:""
    })
  }

  return (
    <>
      <div className="d-grid gap-2">
        <Form onSubmit={handleSubmit}>
          <FloatingLabel
            controlId="floatingInput"
            label="Email address"
            className="mb-3"
          >
            <Form.Control type="email" name = "email" required placeholder="name@example.com" value={userData.email} onChange={submitDetails} />
          </FloatingLabel>
          <FloatingLabel controlId="floatingPassword" label="Password">
            <Form.Control type="password" name ="password" required placeholder="Password" value={userData.password} onChange={submitDetails} />
          </FloatingLabel>
          <p>
            Don't Have An Account? <Link to="/register"><span style={{textDecoration:"underline"}}>Register</span></Link>
          </p>
          <Button variant="primary" size="lg" onClick={submitDetails} type='submit'>
            Login
          </Button>
        </Form>
      </div>
    </>
  )
}

export default Login;
