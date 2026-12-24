import clsx from "clsx";
import ProfileImage from "../ProfileImage/ProfileImage";

interface MedallionProps {
  /** Diary tag of the person, e.g. "alex". */
  name: string;
  /** Sets the size, and the padding between the two rings. */
  className?: string;
}

/** A profile photo inside two gold rings. */
const Medallion = ({ name, className }: MedallionProps) => (
  <div
    className={clsx(
      "shrink-0 rounded-full border-2 border-leaf bg-ink",
      className
    )}
  >
    <ProfileImage name={name} className="w-full h-full border! border-leaf/50!" />
  </div>
);

export default Medallion;
