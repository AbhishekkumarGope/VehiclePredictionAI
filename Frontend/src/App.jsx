
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
} from "@mui/material";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Training from "./pages/Training";


// Global Material UI theme
const theme = createTheme({

  palette: {

    mode: "light",

    primary: {
      main: "#2563eb",
      light: "#60a5fa",
      dark: "#1e40af",
      contrastText: "#ffffff",
    },

    secondary: {
      main: "#14243c",
      contrastText: "#ffffff",
    },

    background: {
      default: "#f1f5f9",
      paper: "#ffffff",
    },

    text: {
      primary: "#14243c",
      secondary: "#64748b",
    },

    success: {
      main: "#16a34a",
    },

    error: {
      main: "#dc2626",
    },

    warning: {
      main: "#d97706",
    },

    info: {
      main: "#0284c7",
    },

  },


  // Global typography
  typography: {

    fontFamily: [
      "Inter",
      "Roboto",
      "Arial",
      "sans-serif",
    ].join(","),

    h1: {
      fontWeight: 800,
    },

    h2: {
      fontWeight: 800,
    },

    h3: {
      fontWeight: 700,
    },

    h4: {
      fontWeight: 700,
    },

    h5: {
      fontWeight: 600,
    },

    h6: {
      fontWeight: 600,
    },

    button: {
      fontWeight: 600,
      textTransform: "none",
    },

  },


  // Global border radius
  shape: {
    borderRadius: 8,
  },


  // Material UI component customization
  components: {

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },

    MuiCssBaseline: {
      styleOverrides: {
        body: {
          margin: 0,
          minWidth: 320,
        },
        "#root": {
          width: "100%",
          minHeight: "100vh",
        },
      },
    },

  },

});


// Main application
const App = () => {

  return (

    <ThemeProvider theme={theme}>

      {/* Apply global CSS reset */}
      <CssBaseline />

      {/* React Router */}
      <BrowserRouter>

        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "background.default",
          }}
        >

          {/* Common navigation bar */}
          <Navbar />


          {/* Main page content */}
          <Box
            component="main"
            sx={{
              flexGrow: 1,
              minWidth: 0,
            }}
          >

            <Routes>

              {/* Home page */}
              <Route
                path="/"
                element={<Home />}
              />


              {/* Training page */}
              <Route
                path="/training"
                element={<Training />}
              />


              {/* Redirect invalid URLs */}
              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Routes>

          </Box>

        </Box>

      </BrowserRouter>

    </ThemeProvider>

  );
};

export default App;
