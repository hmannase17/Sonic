import Animation from "/src/components/animation";
import Box from "/src/components/box";
import Header from "/src/components/header";
import Footer from "/src/components/footer";

export default function Home() {
  return (
    <>
      <Header />

      <div className="middle">
        <Animation />

        <div className="left">
          <Box>Create-Room</Box>
          <Box>Join-Room</Box>
        </div>
      </div>

      <Footer />
    </>
  );
}
