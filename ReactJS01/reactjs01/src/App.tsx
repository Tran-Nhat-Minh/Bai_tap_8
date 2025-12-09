import { Outlet } from "react-router-dom";
import Header from "./components/layout/Header";
import axios from "./util/axios.customize";
import { useContext, useEffect } from "react";
import { AuthContext } from "./components/context/AuthContext";
import { Spin } from "antd";

function App() {
  const { setAuth, appLoading, setAppLoading } = useContext(AuthContext);

  useEffect(() => {
    const fetchAccount = async () => {
      setAppLoading(true);
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          setAppLoading(false);
          return;
        }
        const res = await axios.get("/v1/api/account");
        if (res && res.EC === 0 && res.data) {
          setAuth({
            isAuthenticated: true,
            user: {
              email: res.data.email,
              name: res.data.name,
              role: res.data.role
            }
          })
        } else {
          // Invalid response, clear token
          localStorage.removeItem("access_token");
        }
      } catch (error) {
        // User not authenticated, clear token
        console.log("Auth check failed:", error);
        localStorage.removeItem("access_token");
      } finally {
        setAppLoading(false);
      }
    }

    fetchAccount()
  }, [setAuth, setAppLoading])

  return (
    <>
      {appLoading === true ?
        <div style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)"
        }}>
          <Spin />
        </div>
        :
        <>
          <Header />
          <Outlet />
        </>
      }
    </>
  )
}

export default App