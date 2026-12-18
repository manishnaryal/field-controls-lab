A long input-output experiment can support more than one model. Extract an impulse response from ordinary operating data, realize a compact linear state model, and compare it with a sparse nonlinear model on a new sequence of commands.

## Reduce for control | §9.1 · PDF 461

For a stable discrete system $x^+=Ax+Bu$, $y=Cx+Du$, the controllability Gramian sums $A^kBB^T(A^T)^k$. The observability Gramian sums $(A^T)^k C^T C A^k$. A state may dominate natural motion yet have little effect on the measured output. Another may store little energy but transmit the chosen input strongly to a critical sensor. Balanced reduction considers excitation and observation together.

The impulse coefficients, also called Markov parameters, are $g_0=D$ and $g_j=CA^{j-1}B$ for $j\ge1$. Forming a block Hankel matrix from successive $g_j$ implicitly multiplies an observability array by a controllability array. Its rank in exact data is at most the state dimension. With sufficient rows and columns it reaches the minimal realization order for a controllable, observable system.

? A two-state system has one mode unobservable at the chosen sensor. What is the largest possible rank of the strictly dynamic Hankel matrix? | 1 | The output sequence can show at most one independent dynamical mode. Adding a sensor that sees the missing direction may increase the rank.

## Eigensystem realization algorithm | §9.3 · PDF 479

For strictly proper SISO data use $H_{ij}=g_{i+j+1}$ and $H'_{ij}=g_{i+j+2}$ with zero-based indices. Truncate the SVD of $H$ to $U_r\Sigma_r V_r^T$. Split the singular values evenly between observability and reachability factors. The shifted matrix inserts one step of propagation between them.

$$A_r=\Sigma_r^{-1/2}U_r^T H' V_r\Sigma_r^{-1/2},\quad B_r=\Sigma_r^{1/2}V_r^T e_1,\quad C_r=e_1^T U_r\Sigma_r^{1/2}.$$

For multiple inputs and outputs select the first input block and first output block in place of the single column and row. Retain $D=g_0$ separately. For $g_1=0.25,g_2=0.205,g_3=0.1681$, each successive entry is 0.82 times the previous one. The ideal Hankel matrix has rank one and $H'=0.82H$. ERA therefore returns pole 0.82 and product $C_rB_r=0.25$. State coordinates are only determined up to a similarity transformation. Compare impulse coefficients and output responses, rather than individual realization coordinates.

? Which impulse coefficient is the bottom-right element of a 5 by 5 zero-based shifted Hankel matrix? Enter the subscript. | 10 | $4+4+2=10$. Its unshifted partner ends at $g_9$. Ten dynamic coefficients are required for this pair.

## OKID from ordinary input-output data | §9.3 · PDF 482

An impulse experiment may be impractical or noisy. Observer/Kalman filter identification introduces a stable observer description. With prediction injection $L$, write $\hat x^+=(A-LC)\hat x+(B-LD)u+Ly$. If the observer memory decays, a finite history of measured inputs and outputs approximates the current output. Regress that history on the observed response to estimate observer Markov parameters.

For a strictly proper scalar model use $y_k\approx\sum_{j=1}^L(b_j u_{k-j}+a_j y_{k-j})$. Recover the plant coefficients by substituting a unit pulse and zero prehistory. This sign convention gives $g_1=b_1$ and $g_k=b_k+\sum_{j=1}^{k-1}a_jg_{k-j}$ up to the fitted length. The lab uses ten lags, a small ridge term and a rank-one ERA from two 5 by 5 blocks. The leading singular vectors are computed by power iteration.

? With $b_1=0.25$, $b_2=0.08$ and $a_1=0.5$, what is $g_2$? | 0.205 | Add the direct lag-two term and the propagated first coefficient, $0.08+0.5(0.25)$. Omitting this recursion would identify the observer sequence instead of the plant.

## Compare with SINDy for control | §10.2 · PDF 498

The simulated plant is $x_{k+1}=0.82x_k+0.25u_k-cx_k^3$ with measured state plus optional sensor noise. Inputs change every four samples. Both fits use the same training record. The discrete sparse regression fits increments from $[x,u,x^2,xu,u^2,x^3]$ in fixed normalized coordinates, using a small ridge term and sequential thresholding. ERA predicts the output through its realized internal state. The test rollouts start from rest, receive the same new inputs and see no future measurements.

@ realization

Start with zero drag and zero noise. Both models recover the linear law. Restore $c=0.14$ and sensor deviation 0.01. On the supplied record the ERA pole is about 0.775 and test RMSE about 0.0382. The sparse model retains linear state, input and cubic terms, with test RMSE about 0.0007. Reduce training amplitude while keeping test amplitude fixed. The cubic column can become indistinguishable from noise. A sparse rollout outside the lab range is flagged rather than scored.

The example favors a library that contains the exact physical law. A partially observed system can favor a dynamic realization instead. Use multiple operating amplitudes and validate closed-loop predictions near the proposed controller bandwidth before deciding. If the test record informed your choice of library or threshold, reserve a third record for final reporting.

? For $c=0.14$, what is the local state derivative of the discrete map at $x=1$? | 0.4 | Differentiate to obtain $0.82-3cx^2$. A single fitted linear pole averages local behavior across the experiment. This matters when the controller moves to another operating region.

## Optional extension into reinforcement learning | Ch. 11 · PDF 530

In a Markov decision process the policy chooses actions based on the available state. A discounted return adds rewards $r_t+\gamma r_{t+1}+\cdots$. For quadratic tracking one might choose negative tracking and effort costs as reward. Model-based control uses a transition model to evaluate actions. Tabular Q-learning instead updates an action value from experienced transitions.

$$Q(s,a)\leftarrow Q(s,a)+\alpha[r+\gamma\max_{a'}Q(s',a')-Q(s,a)].$$

Use a simulated plant and define terminal conditions, action limits and evaluation disturbances before training. An agent optimized on one initial state may learn little about recovery. Compare with the same constrained baseline using cost, violations, energy and multiple unseen start states. Reward penalties alone do not provide a proof of constraint satisfaction.

? With current action value 2, reward 1, discount 0.9, best next value 4 and learning rate 0.1, what updated value follows? | 2.26 | The target is 4.6, so add 0.1 times the 2.6 prediction error. For a true terminal transition the continuation term is usually zero.
