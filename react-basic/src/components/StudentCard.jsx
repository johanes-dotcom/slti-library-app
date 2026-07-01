const StudentCard = ({ name, major, semester }) => {
  return (
    <div className="card">
      <h2>{name}</h2>

      <p>Program Studi: {major}</p>
      <p>Semester: {semester}</p>
    </div>
  );
};

export default StudentCard;

