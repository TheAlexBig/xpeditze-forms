import { formatDate, parseDisplayDate } from './DateFormat';

export const ageAt = (birthDate, eventDate) => {
  if (
    !birthDate ||
    !eventDate ||
    parseDisplayDate(formatDate(birthDate)) !== birthDate ||
    parseDisplayDate(formatDate(eventDate)) !== eventDate
  )
    return null;
  const years = Number(eventDate.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return years - Number(eventDate.slice(5) < birthDate.slice(5));
};

const GetAge = (date) => {
  const today = new Date();
  const birthDate = new Date(date);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }
  return age;
};
export default GetAge;
