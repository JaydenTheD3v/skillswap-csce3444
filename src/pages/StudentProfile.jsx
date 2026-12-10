import {Link, useParams, useNavigate, useLocation } from  "react-router-dom";
import { useState } from "react";
import useResource from "../hooks/useResource";
import { getProfile, startConversation } from "../services/platform";

function Chips({ items, empty }){
  if ( !items || items.length == 0) return <p className="muted">{empty}</p>;
  return (
    <div className="chips">
      {items.map((skill) => (
        <span className="chip" key={skill}>
          {skill}
        </span>
      ))}
    </div>
  );
}

export default function StudentProfile({ userId }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const search = useLocation().state?.discoverSearch;
    const discover = { pathname: "/discover", search };
    const { data: student, loading, error } = useResource(getProfile, id);
    const [opening, setOpening] = useState(false);
    const [messageError, setMessageError] = useState("");

    async function openConversation() {
      setOpening(true);
      setMessageError("");
      try {
        const conversation = await startConversation(id);
        navigate(`/messages?conversation=${conversation}`);
      } catch (error) {
        setMessageError(error.message);
        setOpening(false);
      }
    }

    if (loading) return <p role="status">Loading student…</p>;
    if (error) return <p role="alert">Unable to load this student. {error.message}</p>;
    if  (!student) {
        return (
            <section className="card empty">
                <h1>Student  not  found</h1>
                <p className="muted">We couldn't find a student with that ID.</p>
                <Link to={discover} className="back">← Back to Discover</Link>
            </section>
        );
    }
    
return (
  <section>
    <span className="eyebrow">STUDENT PROFILE</span>

    <h1>{student.name ?? "Unnamed student"}</h1>

    <p className="muted">{student.major || "Major not listed"}</p>

    <h2>About Me</h2>
    <p>
      {student.bio?.trim() || (
        <span className="muted">This student hasn't added a bio yet.</span>
      )}
      </p>
    <h2>Skills I Offer</h2>
    <Chips items={student.skills} empty="No skills listed yet." />

    <h2>Skills I Want to Learn</h2>
    <Chips items={student.wanted} empty="Nothing listed yet." />

    <h2>Availability</h2>
    <p>
      {student.availability?.trim() || (
        <span className="muted">No availability listed.</span>
      )}
    </p>

    {id !== userId && (
      <p className="my-4"><button type="button" onClick={openConversation} disabled={opening}>
        {opening ? "Opening conversation…" : "Send a message"}
      </button></p>
    )}
    {messageError && <p role="alert">{messageError}</p>}
    <Link to={discover} className="back"> ← Back to Discover</Link>
  </section>

);
}