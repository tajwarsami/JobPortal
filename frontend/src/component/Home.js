import { useState, useEffect } from "react";
import {
  Button,
  Grid,
  Typography,
  Paper,
  Modal,
  makeStyles,
} from "@material-ui/core";
import axios from "axios";
import apiList from "../lib/apiList";
import DescriptionIcon from "@material-ui/icons/Description";
import ChipInput from "material-ui-chip-input";

const useStyles = makeStyles((theme) => ({
  modalStyle: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "80%",
    padding: theme.spacing(3),
    backgroundColor: theme.palette.background.paper,
  },
}));

const Applications = () => {
  const classes = useStyles();
  const [applications, setApplications] = useState([]);
  const [popup, setPopup] = useState({
    open: false,
    severity: "",
    message: "",
  });
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    const getData = () => {
      axios
        .get(apiList.applications, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((response) => {
          setApplications(response.data);
        })
        .catch(() => {
          setPopup({
            open: true,
            severity: "error",
            message: "Error fetching applications",
          });
        });
    };

    getData();
  }, []);

  const handleOpenModal = (application) => {
    setSelectedApplication(application);
    setSkills(application.skills || []);
  };

  const handleCloseModal = () => {
    setSelectedApplication(null);
    setSkills([]);
  };

  const handleAccept = (id) => {
    axios
      .post(
        `${apiList.applications}/${id}/accept`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then(() => {
        setApplications((prev) =>
          prev.map((app) =>
            app._id === id ? { ...app, status: "accepted" } : app
          )
        );
      })
      .catch(() => {
        setPopup({ open: true, severity: "error", message: "Error accepting application" });
      });
  };

  const handleReject = (id) => {
    axios
      .post(
        `${apiList.applications}/${id}/reject`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      .then(() => {
        setApplications((prev) =>
          prev.map((app) =>
            app._id === id ? { ...app, status: "rejected" } : app
          )
        );
      })
      .catch(() => {
        setPopup({ open: true, severity: "error", message: "Error rejecting application" });
      });
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Applications
      </Typography>
      <Grid container spacing={2}>
        {applications.map((application) => (
          <Grid item xs={12} md={6} lg={4} key={application._id}>
            <Paper style={{ padding: 16 }}>
              <Typography variant="h6">{application.job.title}</Typography>
              <Typography variant="body2" color="textSecondary">
                {application.job.company}
              </Typography>
              <Button
                startIcon={<DescriptionIcon />}
                onClick={() => handleOpenModal(application)}
              >
                View Details
              </Button>
              <div>
                {application.status === "pending" && (
                  <>
                    <Button
                      color="primary"
                      variant="contained"
                      onClick={() => handleAccept(application._id)}
                    >
                      Accept
                    </Button>
                    <Button
                      color="secondary"
                      variant="contained"
                      onClick={() => handleReject(application._id)}
                    >
                      Reject
                    </Button>
                  </>
                )}
                {application.status !== "pending" && (
                  <Typography>Status: {application.status}</Typography>
                )}
              </div>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Modal for Application Details */}
      <Modal
        open={!!selectedApplication}
        onClose={handleCloseModal}
      >
        <div className={classes.modalStyle}>
          {selectedApplication && (
            <>
              <Typography variant="h5">{selectedApplication.job.title}</Typography>
              <Typography variant="body1">
                {selectedApplication.job.description}
              </Typography>
              <ChipInput
                value={skills}
                readOnly
                fullWidth
              />
              <Button onClick={handleCloseModal}>Close</Button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Applications;
