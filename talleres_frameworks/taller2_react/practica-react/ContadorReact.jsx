// 1. Extraer el Hook useState desde React
const { useState } = React;

// 2. Componente con el estado likes iniciado en 0
function BotonMeGusta() {
  const [likes, setLikes] = useState(0);

  // 3. Botón que suma 1 al hacer clic y muestra el conteo
  return (
    <button onClick={() => setLikes(likes + 1)}>
      Me gusta (React): {likes}
    </button>
  );
}

// 4. Renderizar el componente dentro de #root
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<BotonMeGusta />);