import StudentCard from "./StudentCard";

const Body = () => {
  const name = "Johanes Kelvin Ge'e";
  const major = "Teknik Informatika";
  const semester = 6;

  return (
    <StudentCard name={name} major={major} semester={semester} />
  );
};

export default Body;


