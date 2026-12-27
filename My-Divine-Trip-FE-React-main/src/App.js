import "/node_modules/bootstrap/dist/js/bootstrap.js";
import "/node_modules/bootstrap/dist/css/bootstrap.css";
import "./App.css";
import { useLocation, useRoutes } from "react-router-dom";
import { routes } from "./route";
import "/node_modules/bootstrap/dist/js/bootstrap.js";
import "/node_modules/bootstrap/dist/css/bootstrap.css";
import "./App.css";
import { Suspense, useEffect } from "react";
// import { Spin } from "antd";
import { Grid } from "react-loader-spinner";

// Kept outside App: a component defined during render is remounted every time.
const appRoutes = routes();
function RouteLayout() {
  return useRoutes(appRoutes);
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense
        fallback={
          <div className="loaderBox">
            {/* <Spin /> */}
            <Grid
              visible={true}
              height="80"
              width="80"
              color="#F7CC42"
              ariaLabel="grid-loading"
              radius="12.5"
              wrapperStyle={{}}
              wrapperClass="grid-wrapper"
            />
          </div>
        }
      >
        <RouteLayout />
      </Suspense>
    </>
  );
}

export default App;
