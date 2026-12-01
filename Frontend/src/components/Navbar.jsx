
import React, { useState } from "react";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";

import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import HomeIcon from "@mui/icons-material/Home";
import PsychologyIcon from "@mui/icons-material/Psychology";
import MenuIcon from "@mui/icons-material/Menu";

import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);

  const navItems = [
    {
      name: "Home",
      path: "/",
      icon: <HomeIcon />,
    },
    {
      name: "Training",
      path: "/training",
      icon: <PsychologyIcon />,
    },
  ];

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar
      position="sticky"
      elevation={2}
      sx={{
        backgroundColor: "#14243c",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: 76 }}>

          {/* Logo and application name */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textDecoration: "none",
              color: "white",
              flexGrow: 1,
            }}
          >
            <DirectionsCarIcon
              sx={{
                fontSize: 38,
                color: "#60a5fa",
              }}
            />

            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  letterSpacing: 0.5,
                }}
              >
                VehicleVision AI
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  color: "#94a3b8",
                  display: {
                    xs: "none",
                    sm: "block",
                  },
                }}
              >
                Intelligent Vehicle Classification
              </Typography>
            </Box>
          </Box>

          {/* Desktop navigation */}
          <Box
            sx={{
              display: {
                xs: "none",
                md: "flex",
              },
              gap: 2,
            }}
          >
            {navItems.map((item) => (
              <Button
                key={item.name}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                sx={{
                  color: "white",
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 500,
                  px: 2,
                  borderRadius: 2,
                  backgroundColor:
                    location.pathname === item.path
                      ? "rgba(255,255,255,0.12)"
                      : "transparent",

                  "&:hover": {
                    backgroundColor:
                      "rgba(255,255,255,0.18)",
                  },
                }}
              >
                {item.name}
              </Button>
            ))}
          </Box>

          {/* Mobile navigation */}
          <Box
            sx={{
              display: {
                xs: "flex",
                md: "none",
              },
            }}
          >
            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              onClick={handleMenuOpen}
            >
              <MenuIcon />
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              {navItems.map((item) => (
                <MenuItem
                  key={item.name}
                  component={Link}
                  to={item.path}
                  onClick={handleMenuClose}
                  selected={
                    location.pathname === item.path
                  }
                  sx={{ gap: 1.5 }}
                >
                  {item.icon}
                  {item.name}
                </MenuItem>
              ))}
            </Menu>
          </Box>

        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
