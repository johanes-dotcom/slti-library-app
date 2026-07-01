import { useState } from "react";

const Counter = () => {
    const [count, setCount] = useState(0);

    const increase = () => {
        setCount(count + 1);
    };

    const decrease = () => {
        setCount(count - 1);
    };

    const reset = () => {
        setCount(0);
    };

    return (
        <div className="card">
            <h2>Counter</h2>
            <p>Nilai saat ini: {count}</p>

            <button onClick={increase}>Tambah</button>
            <button onClick={decrease}>Kurang</button>
            <button onClick={reset}>Reset</button>
        </div>
    );
};

export default Counter;